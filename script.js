const API_KEY = "live_2kY0xaXBzikv3idtx6Qw5KNgllGI9df5FgLTuPd2r8nWcTzHNZtbTHE8AmKWtXTW"

const RANDOM_API =
  "https://api.thecatapi.com/v1/images/search?limit=6&has_breeds=1";

const gallery = document.getElementById("gallery");
const breedInfo = document.getElementById("breedInfo");
const statusText = document.getElementById("status");

let currentBreed = null;

// Display breed information once
function showBreedInfo(breed) {
  if (!breed) {
    breedInfo.innerHTML = "";
    return;
  }

  breedInfo.innerHTML = `
        <h2>${breed.name}</h2>

        <p><strong>Origin:</strong> ${breed.origin}</p>

        <p><strong>Temperament:</strong> ${breed.temperament}</p>

        <p><strong>Life Span:</strong> ${breed.life_span} years</p>

        <p>${breed.description}</p>
    `;
}

// Display only images
function showImages(cats) {
  gallery.innerHTML = "";

  cats.forEach(cat => {
    const img = document.createElement("img");
    img.src = cat.url;
    img.alt = "Cat";
    gallery.appendChild(img);
  });
}

// Random cats
async function loadCats() {

  statusText.innerHTML = "Loading...";
  breedInfo.innerHTML = "";

  try {

    const response = await fetch(RANDOM_API, {
      headers: {
        "x-api-key": API_KEY
      }
    });

    if (!response.ok) throw new Error("Failed");

    const data = await response.json();

    statusText.innerHTML = "";

    // Random images belong to different breeds,
    // so don't show a single breed description.
    showImages(data);

    currentBreed = null;

  } catch (err) {

    console.log(err);
    statusText.innerHTML = "Something went wrong.";

  }

}

// Search breed
async function searchBreed() {

  const search = document
    .getElementById("searchInput")
    .value
    .trim()
    .toLowerCase();

  if (search === "") {
    loadCats();
    return;
  }

  statusText.innerHTML = "Searching...";
  gallery.innerHTML = "";
  breedInfo.innerHTML = "";

  try {

    const breedResponse = await fetch(
      "https://api.thecatapi.com/v1/breeds",
      {
        headers: {
          "x-api-key": API_KEY
        }
      }
    );

    const breeds = await breedResponse.json();

    const breed = breeds.find(b =>
      b.name.toLowerCase().includes(search)
    );

    if (!breed) {
      statusText.innerHTML = "No breed found.";
      return;
    }

    currentBreed = breed;

    const imageResponse = await fetch(
      `https://api.thecatapi.com/v1/images/search?limit=6&breed_ids=${breed.id}`,
      {
        headers: {
          "x-api-key": API_KEY
        }
      }
    );

    const cats = await imageResponse.json();

    statusText.innerHTML = "";

    showBreedInfo(breed);
    showImages(cats);

  } catch (err) {

    console.log(err);
    statusText.innerHTML = "Search failed.";

  }

}

// Load More
async function loadMore() {

  if (!currentBreed) {
    loadCats();
    return;
  }

  statusText.innerHTML = "Loading...";

  try {

    const response = await fetch(
      `https://api.thecatapi.com/v1/images/search?limit=6&breed_ids=${currentBreed.id}`,
      {
        headers: {
          "x-api-key": API_KEY
        }
      }
    );

    const cats = await response.json();

    statusText.innerHTML = "";

    cats.forEach(cat => {
      const img = document.createElement("img");
      img.src = cat.url;
      img.alt = "Cat";
      gallery.appendChild(img);
    });

  } catch (err) {

    statusText.innerHTML = "Unable to load more images.";

  }

}

loadCats();

document
  .getElementById("searchBtn")
  .addEventListener("click", searchBreed);

document
  .getElementById("loadBtn")
  .addEventListener("click", loadMore);

document
  .getElementById("searchInput")
  .addEventListener("keypress", e => {

    if (e.key === "Enter")
      searchBreed();

  });