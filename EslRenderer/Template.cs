using System.Text.Json.Serialization;

public class Template
{
    public string? Version { get; set; }    
    public Canvas Canvas { get; set; } = new();
    public List<LabelElement> Elements { get; set; } = new();
}

public class  Canvas
{
    public int Width { get; set; }
    public int Height { get; set; }
    public string Background { get; set; } = "#ffffff";
}

public enum ElementType
{
    Text,
    Image,
    Rectangle
}

public enum ImageType
{
    Barcode,
    Normal
}

[JsonPolymorphic(TypeDiscriminatorPropertyName = "type")]
[JsonDerivedType(typeof(RectangleElement), "rectangle")]
[JsonDerivedType(typeof(TextElement), "text")]
[JsonDerivedType(typeof(ImageElement), "image")]
public abstract class LabelElement
{
    public Guid Id { get; set; }
    public double X { get; set; }
    public double Y { get; set; }
    public double Rotation { get; set; }
}

public class RectangleElement : LabelElement
{
    public double Width { get; set; }
    public double Height { get; set; }
    public string Fill { get; set; } = "";
    public string Stroke { get; set; } = "";
    public double StrokeWidth { get; set; }
}

public class TextElement : LabelElement
{
    public double FontSize { get; set; }
    public string Content { get; set; } = "";
    public string DataType { get; set; } = "";
    public string? Format { get; set; }
    public ConditionalFormatting? ConditionalFormatting { get; set; }
}

public class ImageElement : LabelElement
{
    public string SrcBindingKey { get; set; } = "";
    public double Width { get; set; }
    public double Height { get; set; }
    public ImageType? ImageType { get; set; }
    public string? BarcodeType { get; set; }
}

public class ConditionalFormatting
{
    public bool HighlightNegativePrice { get; set; }
    public string NegativeColor { get; set; } = "";
}