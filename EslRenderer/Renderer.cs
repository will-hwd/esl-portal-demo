using SkiaSharp;
using ZXing;
using ZXing.Common;

public static class Renderer
{
    public static void Render(Template template, Product product, string outputPath)
    {
        using var surface = SKSurface.Create(new SKImageInfo(template.Canvas.Width, template.Canvas.Height));
        var canvas = surface.Canvas;

        // background
        canvas.Clear(SKColor.Parse(template.Canvas.Background));
        foreach (var el in template.Elements)
        {
            if(el is TextElement textElement)
            {
                //string text = ResolveBinding(el.Binding, product);
                DrawText(canvas, textElement.Content, textElement);
            }            
            else if(el is RectangleElement rectElement)
            {
                DrawRectangle(canvas, rectElement);
            }
            else if(el is ImageElement imageElement)
            {
                DrawImage(canvas, imageElement).Wait();
            }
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

    private static void DrawText(SKCanvas canvas, string text, TextElement el)
    {
        using var paint = new SKPaint
        { 
            Color = SKColors.Black,            
            IsAntialias = true
        };

        var font = new SKFont
        {
            //Typeface = SKTypeface.FromFamilyName(el.Style.FontFamily),
            Size = (float)el.FontSize
        };

        var metrics = font.Metrics;

        float scaleX = 1;
        float scaleY = 1;

        //canvas.Save();
        //canvas.Scale(scaleX, scaleY);

        canvas.DrawText(text, (float)el.X, (float)(el.Y - metrics.Ascent), font, paint);

        //canvas.Restore();
    }

    private static void DrawRectangle(SKCanvas canvas, RectangleElement el)
    {
        using var paint = new SKPaint
        {
            Color = SKColor.Parse(el.Fill),
            Style = SKPaintStyle.Fill,
            IsAntialias = true
        };
        using var strokePaint = new SKPaint
        {
            Color = SKColor.Parse(el.Stroke),
            Style = SKPaintStyle.Stroke,
            StrokeWidth = (float)el.StrokeWidth,
            IsAntialias = true
        };
        var rect = new SKRect((float)el.X, (float)el.Y, (float)(el.X + el.Width), (float)(el.Y + el.Height));
        canvas.DrawRect(rect, paint);
        if (el.StrokeWidth > 0)
        {
            canvas.DrawRect(rect, strokePaint);
        }
    }

    private static async Task DrawImage(SKCanvas canvas, ImageElement el)
    {
        if(el.ImageType == ImageType.Barcode)
        {
            var bitmap = GenerateBarcode(el.SrcBindingKey, el.BarcodeType ?? "qr", (int)el.Width, (int)el.Height);
            var destRect = new SKRect((float)el.X, (float)el.Y, (float)(el.X + el.Width), (float)(el.Y + el.Height));
            canvas.DrawBitmap(bitmap, destRect);
            return;
        } else
        {
            var bitmap = await LoadImageAsync(el.SrcBindingKey);
            var destRect = new SKRect((float)el.X, (float)el.Y, (float)(el.X + el.Width), (float)(el.Y + el.Height));
            canvas.DrawBitmap(bitmap, destRect);
        }        
    }

    static async Task<SKBitmap?> LoadImageAsync(string url)
    {
        try
        {
            using var http = new HttpClient();
            var bytes = await http.GetByteArrayAsync(url);

            return SKBitmap.Decode(bytes);
        }
        catch
        {
            return null;
        }
    }

    static SKBitmap GenerateBarcode(string content, string type, int width, int height)
    {
        var format = type switch
        {
            "qr" => BarcodeFormat.QR_CODE,
            "CODE128" => BarcodeFormat.CODE_128,
            "EAN13" => BarcodeFormat.EAN_13,
            _ => BarcodeFormat.QR_CODE
        };

        var writer = new BarcodeWriterPixelData
        {
            Format = format,
            Options = new EncodingOptions
            {
                Width = width,
                Height = height,
                Margin = 0
            }
        };

        var pixelData = writer.Write(content);

        var bitmap = new SKBitmap(pixelData.Width, pixelData.Height);

        unsafe
        {
            fixed (byte* ptr = pixelData.Pixels)
            {
                bitmap.InstallPixels(
                    new SKImageInfo(pixelData.Width, pixelData.Height, SKColorType.Bgra8888),
                    (IntPtr)ptr,
                    pixelData.Width * 4
                );
            }
        }

        return bitmap;
    }
}