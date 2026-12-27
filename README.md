# El Restaurante El Parque 🍜

Website and menu for **El Restaurante El Parque**, a restaurant in Panama that serves **Chinese** and **Creole** food.

**[See it live: elrestauranteelparque.netlify.app](https://elrestauranteelparque.netlify.app/)**

[![Home page with a fried snapper on a round Chinese frame, next to a pagoda, bamboo and cherry trees](./img/github-preview/home.webp)](https://elrestauranteelparque.netlify.app/)

## What it does

- **Full menu:** 99 dishes in 7 categories, each with its photo, description and price, plus its variants when it has them.
- **English and Spanish,** with one button to switch.
- **Dark and light mode.**
- **Seasonal themes** that turn on by themselves for Halloween, Panama's independence month and Christmas. Visitors can turn them off.
- **Made for phones first:** one card per dish, with the category bar always within reach.
- **Small details:** chopsticks as the cursor, a bamboo scroll bar, falling petals and liquid-glass buttons. Animations stop for people who ask their device for less motion.

## Screenshots

### Desktop

| Menu | Dish details |
| --- | --- |
| ![Appetizers section with fried wonton, spring rolls and stuffed wonton](./img/github-preview/menu.webp) | ![Spring rolls with their description and the price of each variant](./img/github-preview/dish.webp) |

| Light mode, in Spanish |
| --- |
| ![Home page in light mode and in Spanish](./img/github-preview/light.webp) |

### Phone

| Home | Dish card | Light mode, in Spanish |
| --- | --- | --- |
| <img src="./img/github-preview/phone-home.webp" alt="Home page on a phone" width="240" /> | <img src="./img/github-preview/phone-menu.webp" alt="Spring rolls card on a phone" width="240" /> | <img src="./img/github-preview/phone-light.webp" alt="Fried wonton card in light mode and in Spanish" width="240" /> |

### Seasonal themes

| Halloween | Independence month | Christmas |
| --- | --- | --- |
| <img src="./img/github-preview/halloween.webp" alt="Purple theme with a full moon, bats and a witch" width="240" /> | <img src="./img/github-preview/independence.webp" alt="Blue theme with Panama flags and the city skyline" width="240" /> | <img src="./img/github-preview/christmas.webp" alt="Christmas theme with snow, string lights and a sleigh" width="240" /> |
| October 15 to 31 | All of November | December 1 to January 6 |

To see one out of season, add `?temporada=halloween`, `?temporada=patrias` or `?temporada=navidad` to the address.

## Built with

- **HTML, CSS and JavaScript** (ES modules), with no framework and no build step
- **Canvas** for the petals, snow, confetti and bats
- **Firebase** for the visit counter
- **Netlify** for hosting; every push to `main` goes live

## Run it on your computer

1. Clone the repository and enter the folder:

   ```bash
   git clone https://github.com/kelvinhe04/ElRestauranteElParque.git
   cd ElRestauranteElParque
   ```

2. Start a local server. Opening `index.html` directly does not work, because browsers block JavaScript modules in local files.

   ```bash
   python -m http.server 8000
   ```

3. Open <http://localhost:8000>.

## Where things are

| To change | Edit |
| --- | --- |
| Dishes, prices and descriptions | `js/menuData.js` |
| Season dates and decorations | `js/temporadas.js` |
| Colors, fonts and layout | `style.css` |
| Dish photos | `img/menu-items/` |

## Author

Designed and developed by [Kelvin He](https://kelvin-he.netlify.app/).
