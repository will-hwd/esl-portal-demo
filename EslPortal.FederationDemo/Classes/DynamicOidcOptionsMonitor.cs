using EslPortal.FederationDemo.Classes;
using Microsoft.AspNetCore.Authentication.OpenIdConnect;
using Microsoft.Extensions.Options;

public class DynamicOidcOptionsMonitor : IOptionsMonitor<OpenIdConnectOptions>
{
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly Dictionary<string, CompanyAuthConfig> _companies;

    public DynamicOidcOptionsMonitor(
        IHttpContextAccessor httpContextAccessor,
        Dictionary<string, CompanyAuthConfig> companies)
    {
        _httpContextAccessor = httpContextAccessor;
        _companies = companies;
    }

    public OpenIdConnectOptions Get(string name)
    {
        var context = _httpContextAccessor.HttpContext;
        if(context == null)
        {
            return new OpenIdConnectOptions();
        }

        var company = context.Request.Path.Value.Split('/')[2]; // or subdomain logic

        var config = _companies[company];

        return new OpenIdConnectOptions
        {
            Authority = config.Authority,
            ClientId = config.ClientId,
            ClientSecret = config.ClientSecret,
            ResponseType = "code",
            SaveTokens = true
        };
    }

    public OpenIdConnectOptions CurrentValue => Get(Options.DefaultName);

    public IDisposable OnChange(Action<OpenIdConnectOptions, string> listener) => null;
}