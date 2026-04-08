from django.shortcuts import render
from django.http import HttpResponse, JsonResponse
from django.views.decorators.csrf import csrf_exempt
from PIL import Image
import zipfile
import io
import os

def index(request):
    return render(request, 'index.html')

@csrf_exempt
def convert(request):
    if request.method == 'POST':
        images = request.FILES.getlist('images')
        format_type = request.POST.get('format', 'pdf')
        
        if not images:
            return HttpResponse("No images uploaded", status=400)
            
        if format_type == 'pdf':
            # Convert to PDF
            pdf_buffer = io.BytesIO()
            img_list = []
            
            for img_file in images:
                img = Image.open(img_file)
                # Convert RGBA to RGB if necessary for PDF
                if img.mode == 'RGBA':
                    img = img.convert('RGB')
                img_list.append(img)
            
            if img_list:
                img_list[0].save(pdf_buffer, format='PDF', save_all=True, append_images=img_list[1:])
                pdf_buffer.seek(0)
                
                response = HttpResponse(pdf_buffer, content_type='application/pdf')
                response['Content-Disposition'] = 'attachment; filename="converted_images.pdf"'
                return response
                
        elif format_type == 'zip':
            # Convert to ZIP
            zip_buffer = io.BytesIO()
            with zipfile.ZipFile(zip_buffer, 'w') as zf:
                for img_file in images:
                    zf.writestr(img_file.name, img_file.read())
            
            zip_buffer.seek(0)
            response = HttpResponse(zip_buffer, content_type='application/zip')
            response['Content-Disposition'] = 'attachment; filename="converted_images.zip"'
            return response
            
        else:
            return HttpResponse("Invalid format type", status=400)
            
    return HttpResponse("Invalid request", status=405)
