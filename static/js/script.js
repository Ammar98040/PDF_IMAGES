document.querySelectorAll(".drop-zone__input").forEach((inputElement) => {
    const dropZoneElement = inputElement.closest(".drop-zone");

    dropZoneElement.addEventListener("click", (e) => {
        inputElement.click();
    });

    inputElement.addEventListener("change", (e) => {
        if (inputElement.files.length) {
            updateThumbnail(dropZoneElement, inputElement.files);
        }
    });

    dropZoneElement.addEventListener("dragover", (e) => {
        e.preventDefault();
        dropZoneElement.classList.add("drop-zone--over");
    });

    ["dragleave", "dragend"].forEach((type) => {
        dropZoneElement.addEventListener(type, (e) => {
            dropZoneElement.classList.remove("drop-zone--over");
        });
    });

    dropZoneElement.addEventListener("drop", (e) => {
        e.preventDefault();

        if (e.dataTransfer.files.length) {
            inputElement.files = e.dataTransfer.files;
            updateThumbnail(dropZoneElement, e.dataTransfer.files);
        }

        dropZoneElement.classList.remove("drop-zone--over");
    });
});

/**
 * Updates the thumbnail on a drop zone element.
 *
 * @param {HTMLElement} dropZoneElement
 * @param {FileList} files
 */
function updateThumbnail(dropZoneElement, files) {
    const previewContainer = document.getElementById('preview-container');
    previewContainer.innerHTML = ''; // Clear previous previews

    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith("image/")) {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const div = document.createElement('div');
                div.className = 'preview-item';
                div.innerHTML = `<img src="${reader.result}" alt="${file.name}">`;
                previewContainer.appendChild(div);
            };
        }
    }

    let promptElement = dropZoneElement.querySelector(".drop-zone__prompt");
    if (promptElement) {
        promptElement.textContent = `تم اختيار ${files.length} صور`;
    }
}

document.getElementById('upload-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const statusDiv = document.getElementById('status');
    const convertBtn = document.getElementById('convert-btn');
    const images = document.getElementById('images').files;
    const format = document.querySelector('input[name="format"]:checked').value;

    if (images.length === 0) {
        statusDiv.textContent = 'الرجاء اختيار صور أولاً!';
        statusDiv.style.color = 'red';
        return;
    }

    statusDiv.textContent = 'جاري التحويل...';
    statusDiv.style.color = '#3498db';
    convertBtn.disabled = true;

    const formData = new FormData();
    for (let i = 0; i < images.length; i++) {
        formData.append('images', images[i]);
    }
    formData.append('format', format);

    try {
        const response = await fetch('/convert/', {
            method: 'POST',
            body: formData,
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `converted_images.${format}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            statusDiv.textContent = 'تم التحويل بنجاح!';
            statusDiv.style.color = 'green';
        } else {
            statusDiv.textContent = 'حدث خطأ أثناء التحويل.';
            statusDiv.style.color = 'red';
        }
    } catch (error) {
        console.error(error);
        statusDiv.textContent = 'حدث خطأ في الشبكة.';
        statusDiv.style.color = 'red';
    } finally {
        convertBtn.disabled = false;
    }
});
