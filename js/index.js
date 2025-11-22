const openClosetap = document.getElementById("openCloseTap");
const nav = document.getElementById("nav");
const icon = document.getElementById("menuIcon");
let searchContainer = document.getElementById('searchContainer');
let dataRow = document.getElementById('dataRow');

openClosetap.addEventListener('click', function () {
    nav.classList.toggle('open');
    if (nav.classList.contains('open')) {
        icon.classList.remove("fa-bars");
        icon.classList.add("fa-square-xmark");
        openClosetap.classList.add("rotating");
    } else {
        icon.classList.remove("fa-square-xmark");
        icon.classList.add("fa-bars");
        openClosetap.classList.remove("rotating");
    }
});

function showLoading() {
    document.querySelector(".loading-screen").classList.remove("d-none");
    document.querySelector(".loading-screen").classList.add("d-flex");
}
function hideLoading() {
    document.querySelector(".loading-screen").classList.remove("d-flex");
    document.querySelector(".loading-screen").classList.add("d-none");
}

getMealByName();
async function getMealByName(name = "") {
    try {
        showLoading()
        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${name}`);
        let data = await response.json();

        if (data.meals) {
            displayMaels(data.meals);
        } else {
            dataRow.innerHTML = `<h2 class="text-white text-center py-4">No Results Found</h2>`;
        }

    } catch (error) {
        console.log(error);
    }
    finally {
        hideLoading()
    }
}



function displayMaels(arr) {
    let cartona = '';
    for (let i = 0; i < arr.length; i++) {
        cartona += `
        <div class="meal-layout col-md-3" >
            <div class="meal shadow rounded overflow-hidden position-relative" onclick="getMealDetails(${arr[i].idMeal})">
                <img class="w-100" src="${arr[i].strMealThumb}">
                
                <div class="meal-layer d-flex align-items-center  text-black p-2">
                    <h3>${arr[i].strMeal}</h3>
                </div>
            </div>
        </div>
        `;
    }
    dataRow.innerHTML = cartona;
}



async function getMealDetails(id) {
    try {
        showLoading()
        dataRow.innerHTML = "";
        let si = document.getElementById("searchInputs");
        if (si) si.style.display = "none";

        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
        let data = await response.json();

        if (!data.meals) {
            dataRow.innerHTML = `<h2 class="text-white text-center py-4">No Details Found</h2>`;
            return;
        }

        const meal = data.meals[0];

        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];
            if (ingredient && ingredient.trim()) {
                ingredients.push({ ingredient: ingredient.trim(), measure: (measure || '').trim() });
            }
        }

        dataRow.innerHTML = `
        <div class="row py-5 g-4 " id="rowData">
            <div class="col-md-4">
                <img class="w-100 rounded-3" src="${meal.strMealThumb}" alt="${meal.strMeal}">
                <h2 class="text-white mt-3">${meal.strMeal}</h2>
            </div>
            <div class="col-md-8 text-white">
                <h4 class="fw-bolder">Instructions</h4>
                <p>${meal.strInstructions || ''}</p>

                <h5 class="mt-3"><span class="fw-bolder">Area : </span>${meal.strArea || ''}</h5>
                <h5><span class="fw-bolder">Category : </span>${meal.strCategory || ''}</h5>

                <h5 class="mt-3">Recipes :</h5>
                <ul class="list-unstyled d-flex g-3 flex-wrap">
                    ${ingredients.map(it => `<li class="alert alert-info m-2 p-1">${it.measure} ${it.ingredient}</li>`).join('')}
                </ul>

                <h5>Tags :</h5>
                <p>${meal.strTags ? meal.strTags.split(',').join(', ') : ''}</p>

                <a target="_blank" href="${meal.strSource || '#'}" class="btn btn-success me-2">Source</a>
                <a target="_blank" href="${meal.strYoutube || '#'}" class="btn btn-danger">Youtube</a>
            </div>
        </div>
        `;

    } catch (error) {
        console.log(error);
        dataRow.innerHTML = `<h2 class="text-white text-center py-4">Error loading details</h2>`;
    }

    finally {
        hideLoading()
    }
}



document.getElementById('displaySearchInputs').addEventListener('click', function () {

    nav.classList.toggle('open');

    dataRow.innerHTML = '';


    searchContainer.innerHTML = `
        <div class="row py-4" id="searchInputs">
            <div class="col-md-6">
                <input id="searchByName" 
                       class="form-control bg-transparent text-white" 
                       type="text" 
                       placeholder="Search By Name">
            </div>
            <div class="col-md-6">
                <input oninput="searchByFLetter(this.value)" 
                       maxlength="1" 
                       class="form-control bg-transparent text-white" 
                       type="text" 
                       placeholder="Search By First Letter">
            </div>
        </div>
    `;


    document.getElementById('searchByName').addEventListener('input', function () {
        let term = this.value.trim();
        if (term === "") {
            dataRow.innerHTML = "";
        } else {
            getMealByName(term);
        }
    });
});



function searchByFLetter(term) {
    if (term === "") {
        dataRow.innerHTML = "";
    } else {
        getMealByName(term);
    }
}





async function getMealsByCategories() {
    try {
        showLoading()
        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/categories.php`);
        let data = await response.json();
        console.log(data.categories);
        displayAllCategories(data.categories)

    } catch (error) {
        console.log(error);

    }
    finally {
        hideLoading()
    }
}



function displayAllCategories(arr) {
    let cartona = '';
    for (let i = 0; i < arr.length; i++) {
        cartona += `
<div class="col-md-3">
        <div onclick="getCategoryMeals('${arr[i].strCategory}')" class="meal position-relative overflow-hidden rounded-2 cursor-pointer">
            <img class="w-100" src="${arr[i].strCategoryThumb}" alt="" srcset="">
            <div class="meal-layer position-absolute text-center text-black p-2">
                <h3>${arr[i].strCategory}</h3>
                <p>${arr[i].strCategoryDescription}</p>
            </div>
        </div>
    </div>
        `;
    }
    dataRow.innerHTML = cartona;
}



async function getCategoryMeals(meal) {
    try {
        showLoading()
        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${meal}`);
        let data = await response.json();
        console.log(data.meals);
        displayMaels(data.meals)

    } catch (error) {
        console.log(error);

    }
    finally {
        hideLoading()
    }
}


















async function getMealsByArea() {
    try {
        showLoading()
        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/list.php?a=list`);
        let data = await response.json();
        console.log(data.meals);
        displayAllArea(data.meals)


    } catch (error) {
        console.log(error);
    }
    finally {
        hideLoading()
    }
}


function displayAllArea(arr) {
    let cartona = '';
    for (let i = 0; i < arr.length; i++) {
        cartona += `
<div class="col-md-3">
                <div onclick="getAreaMeals('${arr[i].strArea}')" class=" rounded-2 text-center cursor-pointer">
                        <i class="text-light fa-solid fa-house-laptop fa-4x"></i>
                        <h3 class='text-light'>${arr[i].strArea}</h3>
                </div>
        </div>
        `;
    }
    dataRow.innerHTML = cartona;
}



async function getAreaMeals(area) {
    try {
        showLoading()
        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${area}`);
        let data = await response.json();
        console.log(data.meals);
        displayMaels(data.meals)

    } catch (error) {
        console.log(error);

    }
    finally {
        hideLoading()
    }
}















async function getMealsByIngredients() {
    try {
        showLoading()
        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/list.php?i=list`);
        let data = await response.json();
        console.log(data.meals);
        data = data.meals.slice(0, 20);
        displayAllIngredients(data)


    } catch (error) {
        console.log(error);
    }
    finally {
        hideLoading()
    }
}


function displayAllIngredients(arr) {
    let cartona = '';
    for (let i = 0; i < arr.length; i++) {
        cartona += `
<div class="col-md-3">
    <div onclick="getIngredientsMeals('${arr[i].strIngredient}')" class="rounded-2 text-center cursor-pointer">
        <i class=" text-white fa-solid fa-drumstick-bite fa-4x"></i>
        <h3 class='text-white'>${arr[i].strIngredient}</h3>
        <p class='text-white'>
            ${arr[i].strDescription ? arr[i].strDescription.slice(0, 120) : ""}
        </p>
    </div>
</div>
        `;
    }
    dataRow.innerHTML = cartona;
}




async function getIngredientsMeals(ing) {

    try {
        showLoading()
        let response = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?i=${ing}`);
        let data = await response.json();
        console.log(data.meals);
        displayMaels(data.meals)

    } catch (error) {
        console.log(error);

    }
    finally {
        hideLoading()
    }
}






function contactForm() {
    dataRow.innerHTML = `
<div class="contact min-vh-100 d-flex justify-content-center align-items-center">
    <div class="container w-75 text-center">
        <div class="row g-4">
            <div class="col-md-6">
                <input id="nameInput" onkeyup="inputsValidation()" type="text" class="form-control" placeholder="Enter Your Name">
                <div id="nameAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Special characters and numbers not allowed
                </div>
            </div>
            <div class="col-md-6">
                <input id="emailInput" onkeyup="inputsValidation()" type="email" class="form-control " placeholder="Enter Your Email">
                <div id="emailAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Email not valid *exemple@yyy.zzz
                </div>
            </div>
            <div class="col-md-6">
                <input id="phoneInput" onkeyup="inputsValidation()" type="text" class="form-control " placeholder="Enter Your Phone">
                <div id="phoneAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid Phone Number
                </div>
            </div>
            <div class="col-md-6">
                <input id="ageInput" onkeyup="inputsValidation()" type="number" class="form-control " placeholder="Enter Your Age">
                <div id="ageAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid age
                </div>
            </div>
            <div class="col-md-6">
                <input id="passwordInput" onkeyup="inputsValidation()" type="password" class="form-control " placeholder="Enter Your Password">
                <div id="passwordAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid password *Minimum eight characters, at least one letter and one number:*
                </div>
            </div>
            <div class="col-md-6">
                <input id="repasswordInput" onkeyup="inputsValidation()" type="password" class="form-control " placeholder="Repassword">
                <div id="repasswordAlert" class="alert alert-danger w-100 mt-2 d-none">
                    Enter valid repassword 
                </div>
            </div>
        </div>
      <button id="submitBtn" disabled class="btn btn-outline-danger px-2 mt-3">Submit</button>

    </div>
</div>
`
}










function inputsValidation() {

    let nameInput = document.getElementById("nameInput");
    let emailInput = document.getElementById("emailInput");
    let phoneInput = document.getElementById("phoneInput");
    let ageInput = document.getElementById("ageInput");
    let passwordInput = document.getElementById("passwordInput");
    let repasswordInput = document.getElementById("repasswordInput");

    let regex = {
        name: /^[A-Za-z ]{2,}$/,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone: /^(02|\+2)?01[0125][0-9]{8}$/,
        age: /^[1-9][0-9]{0,2}$/,
        password: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/,
    };

    let nameAlert = document.getElementById("nameAlert");
    let emailAlert = document.getElementById("emailAlert");
    let phoneAlert = document.getElementById("phoneAlert");
    let ageAlert = document.getElementById("ageAlert");
    let passwordAlert = document.getElementById("passwordAlert");
    let repasswordAlert = document.getElementById("repasswordAlert");
    let submitBtn = document.getElementById("submitBtn");


    let validName = regex.name.test(nameInput.value);
    let validEmail = regex.email.test(emailInput.value);
    let validPhone = regex.phone.test(phoneInput.value);
    let validAge = regex.age.test(ageInput.value);
    let validPassword = regex.password.test(passwordInput.value);
    let validRepassword = passwordInput.value === repasswordInput.value && passwordInput.value !== "";


    nameAlert.classList.toggle("d-none", validName);
    emailAlert.classList.toggle("d-none", validEmail);
    phoneAlert.classList.toggle("d-none", validPhone);
    ageAlert.classList.toggle("d-none", validAge);
    passwordAlert.classList.toggle("d-none", validPassword);
    repasswordAlert.classList.toggle("d-none", validRepassword);


    if (validName && validEmail && validPhone && validAge && validPassword && validRepassword) {
        submitBtn.removeAttribute("disabled");
    } else {
        submitBtn.setAttribute("disabled", true);
    }
}



document.querySelectorAll(".side-menu nav a").forEach(link => {
    link.addEventListener("click", () => {
        nav.classList.remove("open");
        icon.classList.remove("fa-square-xmark");
        icon.classList.add("fa-bars");
        openClosetap.classList.remove("rotating");
    });
});