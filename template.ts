/*
    Template Editor Settings
        Product Reference can either be: 
            product search of that company, 
                show "Create Product for Reference" (marked as a test product)
            default to our own definition

    Text Template Items
        radio "Text Size" - font size, fix to edges (renders text )

    Drag Template Item onto page
        on hover - ghost of reference item
        on drop - non-ghost reference item and draggable corners / item
        on apply - hide borders unless hovered


    Binding to information
        product.price = { product: { price }}
        custom bindings
            ProductCustomProperty - set via API
            client uses "Custom Property Key", lookup ProductCustomProperty and if not exist warn client
        other bindings:
            Date Time (UTC or not)
            Price (currency option)
            ... look at ESL's and decide


    Components
        Text
            Product name
            Price
            Unit Price
            Description
            Promo text
            Legal Text
            -Properties
                Font family, size, weight
                Line height
                Letter spacing
                Alignment
                Max lines / truncation
                Wrapping rules
        Image
            Product image,
            Brand logo,
            Promo badge image
            -Properties
                Fit mode (cover, contain, stretch)
                Crop region
                Opacity
                Border radius




*/


type Template = {
    width: number;
    height: number;
    elements: Element[];
};

type TemplateElement =
    | TextTemplateElement
    | ImageTemplateElement
    | ShapeTemplateElement;

type TextTemplateElement = {
    type: "text";
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
    binding?: "product.name" | "product.price";
};

type ImageTemplateElement = {
    type: "image";
    x: number;
    y: number;
    src: string;
    width: string
    height: string
    binding?: "product.image"
}

type ShapeTemplateElement = {

}