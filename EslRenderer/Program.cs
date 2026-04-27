using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.Json.Serialization.Metadata;

class Program
{
    static void Main()
    {
        var baseDir = AppDomain.CurrentDomain.BaseDirectory;
        var json = File.ReadAllText(Path.Combine(baseDir, "template.json"));

        var options = new JsonSerializerOptions
        {
            PropertyNameCaseInsensitive = true,
            AllowOutOfOrderMetadataProperties = true
        };
        options.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));

        var template = JsonSerializer.Deserialize<Template>(json, options)!;

        var product = new Product
        {
            Name = "Organic Bananas",
            Price = "£1.99"
        };

        Directory.CreateDirectory("output");

        var fileName = "output/label.png";

        Renderer.Render(template, product, fileName);

        Console.WriteLine($"Rendered {Path.Combine(baseDir, fileName)}");
        Console.WriteLine("Press any key to exit...");
        Console.ReadKey();
    }
}