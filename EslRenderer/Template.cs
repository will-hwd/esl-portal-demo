public class Template
{
    public string? Version { get; set; }
    public int Width { get; set; }
    public int Height { get; set; }
    public string Background { get; set; } = "#ffffff";
    public List<Element> Elements { get; set; } = new();
}

public class Element
{
    public string Type { get; set; } = "";
    public string? Binding { get; set; }
    public Box Box { get; set; } = new();
    public Style Style { get; set; } = new();
    public Fit? Fit { get; set; }
}

public class Box
{
    public float X { get; set; }
    public float Y { get; set; }
    public float Width { get; set; }
    public float Height { get; set; }
}

public class Style
{
    public string FontFamily { get; set; } = "Arial";
    public string FontWeight { get; set; } = "normal";
    public float FontSize { get; set; } = 16;
    public string Color { get; set; } = "#000000";
    public int? LetterSpacing { get; set; }
}

public class Fit
{
    public string Mode { get; set; } = "none"; // stretch
    public int? MaxFontSize { get; set; }
    public int? MinFontSize { get; set; }
    public int Step { get; set; } = 1;
    public bool Multiline { get; set; } = false;
}