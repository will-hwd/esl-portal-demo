using SkiaSharp;

public static class Renderer
{
    public static void Render(Template template, Product product, string outputPath)
    {
        using var surface = SKSurface.Create(new SKImageInfo(template.Width, template.Height));
        var canvas = surface.Canvas;

        // background
        canvas.Clear(SKColor.Parse(template.Background));

        foreach (var el in template.Elements)
        {
            if (el.Type != "text") continue;

            string text = ResolveBinding(el.Binding, product);

            DrawText(canvas, text, el);
        }

        using var image = surface.Snapshot();
        using var data = image.Encode(SKEncodedImageFormat.Png, 100);
        using var stream = File.OpenWrite(outputPath);
        data.SaveTo(stream);
    }

    private static string ResolveBinding(string? binding, Product product)
    {
        return binding switch
        {
            "product.name" => product.Name,
            "product.price" => product.Price,
            _ => ""
        };
    }

    private static void DrawText(SKCanvas canvas, string text, Element el)
    {
        var box = el.Box;

        using var paint = new SKPaint
        {
            Color = SKColor.Parse(el.Style.Color),            
            IsAntialias = true
        };

        var font = new SKFont
        {
            Typeface = SKTypeface.FromFamilyName(el.Style.FontFamily),
            Size = el.Style.FontSize
        };

        float scaleX = 1;
        float scaleY = 1;

        if (el.Fit?.Mode == "stretch")
        {
            var bounds = new SKRect();
            font.Size = 32;
            font.MeasureText(text, paint);

            scaleX = box.Width / bounds.Width;
            scaleY = box.Height / bounds.Height;
        }

        canvas.Save();

        canvas.Translate(box.X, box.Y);
        canvas.Scale(scaleX, scaleY);

        canvas.DrawText(text, 0, 0 - font.Size / 2, font, paint);

        canvas.Restore();
    }
}