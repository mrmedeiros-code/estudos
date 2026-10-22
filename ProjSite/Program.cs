using AspNetCoreGeneratedDocument;
using Microsoft.AspNetCore.Mvc.Routing;
using MyApp.Namespace;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();

var app = builder.Build();

app.UseHttpsRedirection();
app.UseRouting();

app.UseAuthorization();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "Home.Index",
    pattern: "{controller=Home}/{action=Index}")
    .WithStaticAssets();

app.Run();
