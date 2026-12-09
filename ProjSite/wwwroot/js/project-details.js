(() => {
    const dialog = document.getElementById("project-dialog");
    const dialogTitle = document.getElementById("project-dialog-title");
    const dialogDescription = document.getElementById("project-dialog-description");
    const dialogLink = document.getElementById("project-dialog-link");
    const dialogMedia = document.getElementById("project-dialog-media");
    const dialogImage = document.getElementById("project-dialog-image");
    const imagePlaceholder = document.getElementById("project-dialog-placeholder");
    const imageLabel = document.getElementById("project-dialog-image-label");
    const closeButton = dialog?.querySelector(".project-dialog-close");
    const projectCards = document.querySelectorAll(".project-card");

    if (!(dialog instanceof HTMLDialogElement)
        || !(dialogTitle instanceof HTMLElement)
        || !(dialogDescription instanceof HTMLElement)
        || !(dialogLink instanceof HTMLAnchorElement)
        || !(dialogMedia instanceof HTMLElement)
        || !(dialogImage instanceof HTMLImageElement)
        || !(imagePlaceholder instanceof HTMLElement)
        || !(imageLabel instanceof HTMLElement)
        || !(closeButton instanceof HTMLButtonElement)
        || projectCards.length === 0) {
        throw new Error("The project details dialog is missing required elements.");
    }

    let activeCard = null;
    let openingAnimation = null;

    function openProjectDialog(card) {
        if (dialog.open) {
            return;
        }

        const title = card.querySelector(".card-title");
        const description = card.querySelector(".card-text");

        if (!title || !description) {
            throw new Error("A project card is missing its title or description.");
        }

        const cardBounds = card.getBoundingClientRect();
        const originX = cardBounds.left + cardBounds.width / 2 - window.innerWidth / 2;
        const originY = cardBounds.top + cardBounds.height / 2 - window.innerHeight / 2;

        dialogTitle.textContent = title.textContent.trim();
        dialogDescription.textContent = description.textContent.trim();
        imageLabel.textContent = `Imagem de ${title.textContent.trim()}`;
        const projectImage = card.dataset.projectImage?.trim();
        const projectUrl = card.dataset.projectUrl?.trim();

        if (projectImage) {
            let imageSource;

            try {
                imageSource = new URL(projectImage, window.location.href);
            } catch {
                throw new Error(`The project image for "${title.textContent.trim()}" has an invalid URL.`);
            }

            if (imageSource.protocol !== "http:" && imageSource.protocol !== "https:") {
                throw new Error(`The project image for "${title.textContent.trim()}" must use HTTP or HTTPS.`);
            }

            dialogImage.src = imageSource.href;
            dialogImage.alt = `Imagem do projeto ${title.textContent.trim()}`;
            dialogImage.hidden = false;
            imagePlaceholder.hidden = true;
            dialogImage.onerror = () => {
                dialogImage.hidden = true;
                imagePlaceholder.hidden = false;
                console.error(`Unable to load the project image for "${title.textContent.trim()}".`);
            };
        } else {
            dialogImage.removeAttribute("src");
            dialogImage.alt = "";
            dialogImage.hidden = true;
            dialogImage.onerror = null;
            imagePlaceholder.hidden = false;
        }

        if (projectUrl) {
            let destination;

            try {
                destination = new URL(projectUrl, window.location.href);
            } catch {
                throw new Error(`The project link for "${title.textContent.trim()}" is invalid.`);
            }

            if (destination.protocol !== "http:" && destination.protocol !== "https:") {
                throw new Error(`The project link for "${title.textContent.trim()}" must use HTTP or HTTPS.`);
            }

            dialogLink.href = destination.href;
            dialogLink.setAttribute("aria-label", `Abrir ${title.textContent.trim()} em nova aba`);
        } else {
            dialogLink.removeAttribute("href");
            dialogLink.removeAttribute("aria-label");
        }

        activeCard = card;

        dialog.showModal();
        closeButton.focus();

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            const dialogBounds = dialog.getBoundingClientRect();
            const startScale = Math.min(
                cardBounds.width / dialogBounds.width,
                cardBounds.height / dialogBounds.height,
                1
            );

            openingAnimation = dialog.animate(
                [
                    {
                        opacity: 0,
                        transform: `translate(${originX}px, ${originY}px) scale(${startScale})`
                    },
                    {
                        opacity: 1,
                        transform: "translate(0, 0) scale(1)"
                    }
                ],
                {
                    duration: 360,
                    easing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
                    fill: "both"
                }
            );
        }
    }

    projectCards.forEach((card) => {
        card.addEventListener("click", () => openProjectDialog(card));
        card.addEventListener("keydown", (event) => {
            if ((event.key === "Enter" || event.key === " ") && !dialog.open) {
                event.preventDefault();
                openProjectDialog(card);
            }
        });
    });

    closeButton.addEventListener("click", () => dialog.close());
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && dialog.open) {
            event.preventDefault();
            dialog.close();
        }
    });
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
    dialog.addEventListener("close", () => {
        if (openingAnimation) {
            openingAnimation.cancel();
            openingAnimation = null;
        }

        if (activeCard) {
            activeCard.focus();
            activeCard = null;
        }
    });
})();
