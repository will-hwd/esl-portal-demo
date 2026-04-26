
using EslPortal.FederationDemo.Classes;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.Extensions.Options;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorPages();

// - configure OIDC Direct Federation authentication
var companies = new Dictionary<string, CompanyAuthConfig>
{
    ["a"] = new CompanyAuthConfig( // https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationMenuBlade/~/Overview/appId/ba67e1dd-7103-4ea8-8780-8bc9cbc4ee0b/objectId/2f485f40-4dea-460e-abee-4d17bda616c9/isMSAApp~/false/defaultBlade/Overview/appSignInAudience/AzureADMyOrg/servicePrincipalCreated~/true
        CompanyKey: "a",
        Authority: "https://login.microsoftonline.com/0928ab60-40cd-4c13-864c-8a3fb8efe7fd/v2.0",
        ClientId: "ba67e1dd-7103-4ea8-8780-8bc9cbc4ee0b",
        ClientSecret: "NsQ8Q~QYIiQsW2BsQ00nWW47hpXVKP1w.z4mcbb4"
    ) // app secret - Value: NsQ8Q~QYIiQsW2BsQ00nWW47hpXVKP1w.z4mcbb4 - Secret ID: 11155c08-69eb-44ec-8e2f-70700de5bfd1
};

builder.Services.AddSingleton(companies);
//builder.Services.AddHttpContextAccessor();

//builder.Services.AddSingleton<IOptionsMonitor<OpenIdConnectOptions>, DynamicOidcOptionsMonitor>();

var authBuiler = builder.Services
    .AddAuthentication(options =>
    {
        options.DefaultScheme = "Cookies";
        options.DefaultChallengeScheme = "DynamicOIDC";
    })
    .AddCookie()
    .AddOpenIdConnect("DynamicOIDC", options =>
    {
        options.ResponseType = "code";
        options.SaveTokens = true;

        options.ClientId = "placeholder";
        options.Authority = "https://login.microsoftonline.com/common/v2.0";

        options.Events = new OpenIdConnectEvents
        {
            OnRedirectToIdentityProvider = context =>
            {
                var company = context.Properties.Items["company"];
                var config = companies[company];
                context.ProtocolMessage.IssuerAddress = config.Authority;
                context.ProtocolMessage.ClientId = config.ClientId;
                context.ProtocolMessage.ClientSecret = config.ClientSecret;
                return Task.CompletedTask;
            }
        };
    });

builder.Services.AddAuthorization();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseAuthentication();
app.UseAuthorization();

app.MapStaticAssets();
app.MapRazorPages()
   .WithStaticAssets();

app.MapGet("/login/{company}", (string company) =>
{
    var props = new AuthenticationProperties
    {
        RedirectUri = "/profile"
    };

    props.Items["company"] = company;

    return Results.Challenge(props, new[] { "DynamicOIDC" });
});

app.MapGet("/profile", (HttpContext context) =>
{
    var user = context.User;

    var claims = user.Claims.Select(c => new
    {
        c.Type,
        c.Value
    });

    return Results.Json(claims);
});

app.Run();
