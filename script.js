// Toolora Search Functionality

const searchInput = document.querySelector(".search-box input");
const searchButton = document.querySelector(".search-box button");

const toolCards = document.querySelectorAll(".tool-card");

function searchTools() {
    const query = searchInput.value.toLowerCase().trim();

    if (!query) {
        toolCards.forEach(card => card.style.display = "block");
        return;
    }

    let found = false;

    toolCards.forEach(card => {
        const content = card.innerText.toLowerCase();

        if (content.includes(query)) {
            card.style.display = "block";
            found = true;
        } else {
            card.style.display = "none";
        }
    });

    if (!found) {
        alert("No matching category found!");
    }
}

searchButton.addEventListener("click", searchTools);

searchInput.addEventListener("keypress", function(event) {
    if (event.key === "Enter") {
        searchTools();
    }
});
// WORD COUNTER FUNCTION

const textInput = document.getElementById("textInput");

if (textInput) {
    textInput.addEventListener("input", function() {

        const text = textInput.value;

        const words = text.trim()
            ? text.trim().split(/\s+/).length : 0;

        const characters = text.length;

        const noSpaces = text.replace(/\s/g, "").length;

        const sentences = text.trim()
            ? (text.match(/[.!?]+/g) || []).length : 0;

        document.getElementById("words").textContent = words;
        document.getElementById("characters").textContent = characters;
        document.getElementById("noSpaces").textContent = noSpaces;
        document.getElementById("sentences").textContent = sentences;
    });

    document.getElementById("clearText").addEventListener("click", function() {
        textInput.value = "";
        textInput.dispatchEvent(new Event("input"));
    });
}
// PDF MERGER FUNCTION

const pdfFiles = document.getElementById("pdfFiles");
const mergeButton = document.getElementById("mergePDF");
const mergeStatus = document.getElementById("mergeStatus");
const fileMessage = document.getElementById("fileMessage");

if (pdfFiles && mergeButton) {

    pdfFiles.addEventListener("change", function() {
        const count = pdfFiles.files.length;

        fileMessage.textContent = count + " PDF file(s) selected.";
    });

    mergeButton.addEventListener("click", async function() {

        const files = pdfFiles.files;

        if (files.length < 2) {
            mergeStatus.textContent = "Please select at least 2 PDF files.";
            return;
        }

        if (!window.PDFLib) {
            mergeStatus.textContent = "PDF library not loaded. Check your internet connection.";
            return;
        }

        try {
            mergeStatus.textContent = "Merging PDFs...";

            const mergedPDF = await PDFLib.PDFDocument.create();

            for (const file of files) {
                const bytes = await file.arrayBuffer();

                const pdf = await PDFLib.PDFDocument.load(bytes);

                const pages = await mergedPDF.copyPages(
                    pdf,
                    pdf.getPageIndices()
                );

                pages.forEach(page => mergedPDF.addPage(page));
            }

            const mergedBytes = await mergedPDF.save();

            const blob = new Blob([mergedBytes], {
                type: "application/pdf"
            });

            const url = URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = url;
            link.download = "Toolora-Merged.pdf";
            link.click();

            URL.revokeObjectURL(url);

            mergeStatus.textContent = "PDFs merged successfully!";

        } catch (error) {
            mergeStatus.textContent = "Error merging PDFs. Please check your files.";
            console.error(error);
        }
    });
}
// PDF SPLITTER FUNCTION

const splitFile = document.getElementById("splitPDFFile");
const splitButton = document.getElementById("splitPDF");
const pageRange = document.getElementById("pageRange");
const splitStatus = document.getElementById("splitStatus");

if (splitButton) {
    splitButton.addEventListener("click", async function() {

        const file = splitFile.files[0];
        const range = pageRange.value.trim();

        if (!file || !range) {
            splitStatus.textContent = "Select a PDF and enter page numbers.";
            return;
        }

        if (!window.PDFLib) {
            splitStatus.textContent = "PDF library not loaded. Check internet.";
            return;
        }

        try {
            splitStatus.textContent = "Splitting PDF...";

            const bytes = await file.arrayBuffer();
            const originalPDF = await PDFLib.PDFDocument.load(bytes);

            const totalPages = originalPDF.getPageCount();
            const selectedPages = [];

            const parts = range.split(",");

            for (const part of parts) {
                const pages = part.trim().split("-");

                const start = Number(pages[0]);
                const end = pages.length === 2
                    ? Number(pages[1])
                    : start;

                if (
                    !Number.isInteger(start) ||
                    !Number.isInteger(end) ||
                    start < 1 ||
                    end < start ||
                    end > totalPages
                ) {
                    throw new Error("Invalid page range.");
                }

                for (let i = start; i <= end; i++) {
                    selectedPages.push(i - 1);
                }
            }

            const newPDF = await PDFLib.PDFDocument.create();

            const copiedPages = await newPDF.copyPages(
                originalPDF,
                selectedPages
            );

            copiedPages.forEach(page => newPDF.addPage(page));

            const result = await newPDF.save();

            const blob = new Blob([result], {
                type: "application/pdf"
            });

            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");

            link.href = url;
            link.download = "Toolora-Split.pdf";
            link.click();

            setTimeout(() => URL.revokeObjectURL(url), 1000);

            splitStatus.textContent = "PDF split successfully!";

        } catch (error) {
            splitStatus.textContent = error.message;
        }
    });
}
// IMAGE RESIZER FUNCTION

const imageFile = document.getElementById("imageFile");
const imageWidth = document.getElementById("imageWidth");
const imageHeight = document.getElementById("imageHeight");
const resizeButton = document.getElementById("resizeImage");
const resizeStatus = document.getElementById("resizeStatus");
const downloadImage = document.getElementById("downloadImage");

let resizedImageURL = null;

if (resizeButton) {

    resizeButton.addEventListener("click", function() {

        const file = imageFile.files[0];
        const width = Number(imageWidth.value);
        const height = Number(imageHeight.value);

        if (!file) {
            resizeStatus.textContent = "Please select an image.";
            return;
        }

        if (width <= 0 || height <= 0) {
            resizeStatus.textContent = "Enter valid width and height.";
            return;
        }

        const img = new Image();
        const reader = new FileReader();

        reader.onload = function(event) {
            img.src = event.target.result;
        };

        img.onload = function() {

            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");

            canvas.width = width;
            canvas.height = height;

            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(function(blob) {

                if (!blob) {
                    resizeStatus.textContent = "Unable to resize image.";
                    return;
                }

                if (resizedImageURL) {
                    URL.revokeObjectURL(resizedImageURL);
                }

                resizedImageURL = URL.createObjectURL(blob);

                downloadImage.href = resizedImageURL;
                downloadImage.download = "Toolora-Resized.png";
                downloadImage.style.display = "inline-block";

                resizeStatus.textContent = "Image resized successfully!";

            }, "image/png");
        };

        img.onerror = function() {
            resizeStatus.textContent = "Unable to load this image.";
        };

        reader.onerror = function() {
            resizeStatus.textContent = "Unable to read this file.";
        };

        reader.readAsDataURL(file);
    });
}
// IMAGE COMPRESSOR FUNCTION

const compressFile = document.getElementById("compressFile");
const compressQuality = document.getElementById("compressQuality");
const qualityValue = document.getElementById("qualityValue");
const compressButton = document.getElementById("compressImage");
const compressStatus = document.getElementById("compressStatus");
const downloadCompressed = document.getElementById("downloadCompressed");

let compressedURL = null;

if (compressQuality) {
    compressQuality.addEventListener("input", function() {
        qualityValue.textContent = compressQuality.value + "%";
    });
}

if (compressButton) {
    compressButton.addEventListener("click", function() {

        const file = compressFile.files[0];

        if (!file) {
            compressStatus.textContent = "Please select an image.";
            return;
        }

        if (!file.type.startsWith("image/")) {
            compressStatus.textContent = "Please select a valid image.";
            return;
        }

        compressStatus.textContent = "Compressing image...";

        const reader = new FileReader();

        reader.onload = function(event) {
            const img = new Image();

            img.onload = function() {
                const canvas = document.createElement("canvas");
                const ctx = canvas.getContext("2d");

                canvas.width = img.width;
                canvas.height = img.height;

                ctx.drawImage(img, 0, 0);

                const quality = Number(compressQuality.value) / 100;

                canvas.toBlob(function(blob) {
                    if (!blob) {
                        compressStatus.textContent = "Compression failed.";
                        return;
                    }

                    if (compressedURL) {
                        URL.revokeObjectURL(compressedURL);
                    }

                    compressedURL = URL.createObjectURL(blob);

                    downloadCompressed.href = compressedURL;
                    downloadCompressed.download = "Toolora-Compressed.jpg";
                    downloadCompressed.style.display = "inline-block";

                    const oldSize = (file.size / 1024).toFixed(2);
                    const newSize = (blob.size / 1024).toFixed(2);

                    compressStatus.textContent =
                        "Original: " + oldSize + " KB | Compressed: " + newSize + " KB";

                }, "image/jpeg", quality);
            };

            img.onerror = function() {
                compressStatus.textContent = "Unable to load image.";
            };

            img.src = event.target.result;
        };

        reader.readAsDataURL(file);
    });
}
// TEXT CASE CONVERTER FUNCTION

const caseInput = document.getElementById("caseInput");
const caseStatus = document.getElementById("caseStatus");

if (caseInput) {

    document.getElementById("uppercase").addEventListener("click", function() {
        caseInput.value = caseInput.value.toUpperCase();
        caseStatus.textContent = "Converted to UPPERCASE!";
    });

    document.getElementById("lowercase").addEventListener("click", function() {
        caseInput.value = caseInput.value.toLowerCase();
        caseStatus.textContent = "Converted to lowercase!";
    });

    document.getElementById("titlecase").addEventListener("click", function() {
        caseInput.value = caseInput.value.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
        caseStatus.textContent = "Converted to Title Case!";
    });

    document.getElementById("sentencecase").addEventListener("click", function() {
        caseInput.value = caseInput.value.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, char => char.toUpperCase());
        caseStatus.textContent = "Converted to Sentence Case!";
    });

    document.getElementById("copyText").addEventListener("click", async function() {
        try {
            await navigator.clipboard.writeText(caseInput.value);
            caseStatus.textContent = "Text copied successfully!";
        } catch (error) {
            caseStatus.textContent = "Copy failed. Please copy manually.";
        }
    });
}
// QR CODE GENERATOR FUNCTION

const qrInput = document.getElementById("qrInput");
const generateQR = document.getElementById("generateQR");
const qrResult = document.getElementById("qrResult");
const downloadQR = document.getElementById("downloadQR");
const qrStatus = document.getElementById("qrStatus");

if (generateQR) {

    generateQR.addEventListener("click", function() {

        const text = qrInput.value.trim();

        if (!text) {
            qrStatus.textContent = "Please enter text or a URL.";
            return;
        }

        if (typeof QRCode === "undefined") {
            qrStatus.textContent = "QR library not loaded. Check your internet.";
            return;
        }

        qrResult.innerHTML = "";

        new QRCode(qrResult, {
            text: text,
            width: 200,
            height: 200,
            correctLevel: QRCode.CorrectLevel.H
        });

        qrStatus.textContent = "QR Code generated successfully!";

        downloadQR.style.display = "inline-block";

        downloadQR.onclick = function() {
            const qrImage = qrResult.querySelector("img");
            const qrCanvas = qrResult.querySelector("canvas");

            const imageURL = qrImage
                ? qrImage.src
                : qrCanvas.toDataURL("image/png");

            const link = document.createElement("a");
            link.href = imageURL;
            link.download = "Toolora-QR-Code.png";
            link.click();
        };
    });
}