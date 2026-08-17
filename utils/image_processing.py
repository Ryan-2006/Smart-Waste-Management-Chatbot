from PIL import Image, ImageStat, ImageFilter
import io

def process_uploaded_image(file_bytes: bytes):
    try:
        image = Image.open(io.BytesIO(file_bytes)).convert("RGB")
        # Resize image for optimal inference while preserving aspect ratio
        max_size = (800, 800)
        image.thumbnail(max_size, Image.Resampling.LANCZOS)
        
        # Calculate visual metrics for feature heuristics
        stats = ImageStat.Stat(image)
        mean_rgb = stats.mean
        extrema = image.getextrema()
        
        # Edge density metric via filter
        edges = image.filter(ImageFilter.FIND_EDGES)
        edge_stat = ImageStat.Stat(edges)
        edge_density = sum(edge_stat.mean) / 3.0
        
        return {
            "image": image,
            "width": image.width,
            "height": image.height,
            "mean_rgb": mean_rgb,
            "edge_density": edge_density,
            "format": image.format or "JPEG"
        }
    except Exception as e:
        raise ValueError(f"Invalid image format or corrupted file: {str(e)}")
