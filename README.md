# Food e-shop market game 🛒

A classroom business simulation. Each team runs an online food shop that competes with the other shops for the same customers. Every month the teams decide:

- **Price and sales channels:** own web shop, Allegro marketplace, B2B (shops and cafés)
- **Delivery:** who pays, courier or parcel locker, eco packaging
- **Advertising:** Google, Instagram/TikTok, Allegro Ads
- **People:** how many workers (hiring and firing cost money)
- **Suppliers:** order from several suppliers that differ in price, quality, freshness, reliability and delivery time. **Every supplier sends its own delivery van, and the team pays for each van unless it has signed a delivery agreement with that supplier.**
- **Investments and money:** ERP, better web shop, email tool, photos, packing machine, loyalty programme, own van, bank loan

Each month starts with an animated calendar page and the month's news (Christmas rush, heat wave, fuel prices, food scandal…). Then the market opens and the customers choose between the shops. Results show sales, costs, what happened and a coach with tips for managing better. At the end every shop gets a **report card** (grades for pricing, stock, staff, marketing, suppliers and finance) and a list of **money leaks**: profit a better manager could have kept.

## Ways to play

| Mode | How |
|---|---|
| **Practice alone** | One student plays against 1–3 computer shops on one screen. |
| **Classroom** | The teacher opens the market screen, chooses the months and scenarios, and sends each team its private link. Teams send a short decision code, the teacher runs the market and gives each team a result code. Computer shops can join the market too. |

The teacher chooses the first calendar month, the number of months (3–12) and the scenario for each month (or uses a quick plan: holiday season, crisis year, growth…). Months that have not started can be changed during the game.

## Technical

A static website (HTML, CSS, JavaScript) with no server and no build step. Game data is saved in each browser (localStorage); teams and the teacher exchange short codes. It works on GitHub Pages or from any web server.

All numbers are simple and invented for teaching.
