var i = 0;
var imgArray = [
    "image1.jpg",
    "image2.avif",
    "img3.webp"
];

function ndrroImg(){
    document.getElementById('slideshow').src = imgArray[i];
    if(i < imgArray.length - 1){
        i++;
    } else {
        i = 0;
    }
}

document.body.addEventListener('load', ndrroImg());