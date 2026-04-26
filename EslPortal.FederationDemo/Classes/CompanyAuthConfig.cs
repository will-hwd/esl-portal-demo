namespace EslPortal.FederationDemo.Classes;

public record CompanyAuthConfig(
    string CompanyKey,
    string Authority,
    string ClientId,
    string ClientSecret
);
