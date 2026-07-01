from PIL import Image

def remove_background(input_path, output_path):
    img = Image.open(input_path).convert("RGBA")
    datas = img.getdata()

    newData = []
    # threshold for dark background
    for item in datas:
        # if the pixel is dark (r, g, b all < 50), make it transparent
        # otherwise keep it, but maybe adjust transparency based on lightness
        # Actually, simpler: make alpha channel equal to the lightness of the pixel
        # Since it's a white logo on black background
        r, g, b, a = item
        # luminosity
        lum = int(0.299*r + 0.587*g + 0.114*b)
        newData.append((r, g, b, lum))

    img.putdata(newData)
    img.save(output_path, "PNG")

remove_background("public/logo.png", "public/logo_transparent.png")
