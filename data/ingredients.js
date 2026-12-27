/* Ingredient catalogue. One line each:
   id | Name | aisle | keep | base unit | pack size | pack name | grams per cup (only for g-based items measured in spoons/cups)
   keep:  F = fresh, use this week   P = keeps for weeks   S = staple (assumed in the cupboard, listed under "check")
   base:  g, ml, or ea[:label]       pack size 0 = buy exactly what you need */
window.RAW_RECIPES = [];
window.RAW_INGREDIENTS = `
beef-mince|Beef mince|meat|F|g|0||
pork-mince|Pork mince|meat|F|g|0||
chicken-mince|Chicken mince|meat|F|g|0||
lamb-mince|Lamb mince|meat|F|g|0||
chicken-thigh|Chicken thigh fillets|meat|F|g|0||
chicken-breast|Chicken breast|meat|F|g|0||
chicken-bone-in|Chicken thighs, bone-in|meat|F|g|0||
chicken-drumstick|Chicken drumsticks|meat|F|g|0||
chicken-wings|Chicken wings|meat|F|g|0||
chicken-whole|Whole chicken (about 1.8 kg)|meat|F|ea|0||
beef-chuck|Beef chuck (or gravy beef)|meat|F|g|0||
beef-steak|Beef rump or sirloin steak|meat|F|g|0||
beef-brisket|Beef brisket|meat|F|g|0||
beef-sliced|Beef, paper-thin slices (hot pot style)|meat|F|g|0||
beef-ribs|Beef short ribs|meat|F|g|0||
pork-belly|Pork belly|meat|F|g|0||
pork-shoulder|Pork shoulder (or scotch)|meat|F|g|0||
pork-fillet|Pork fillet|meat|F|g|0||
pork-chops|Pork loin chops|meat|F|g|0||
pork-ribs|Pork ribs|meat|F|g|0||
lamb-diced|Lamb shoulder, diced|meat|F|g|0||
lamb-leg|Leg of lamb|meat|F|g|0||
lamb-shanks|Lamb shanks|meat|F|ea|0||
duck-breast|Duck breast|meat|F|g|0||
sausages|Good sausages|meat|F|g|0||
italian-sausage|Italian pork sausages|meat|F|g|0||
chorizo|Chorizo|meat|P|g|250|pack|
bacon|Bacon|meat|F|g|250|pack|
pancetta|Pancetta|meat|F|g|200|pack|
prosciutto|Prosciutto|meat|F|g|100|pack|
lap-cheong|Lap cheong (Chinese sausage)|asian|P|g|250|pack|
prawns|Prawns, peeled|sea|F|g|0||
white-fish|Firm white fish fillets|sea|F|g|0||
salmon|Salmon fillets|sea|F|g|0||
squid|Squid tubes|sea|F|g|0||
mussels|Mussels|sea|F|g|1000|bag|
marinara-mix|Seafood marinara mix|sea|F|g|0||
onion|Brown onion|veg|P|ea|0||
red-onion|Red onion|veg|P|ea|0||
shallot|Eschalot (French shallot)|veg|P|ea|0||
garlic|Garlic|veg|P|ea:clove|10|bulb|
ginger|Ginger|veg|F|g|0||240
galangal|Galangal|veg|F|g|0||240
turmeric-fresh|Fresh turmeric|veg|F|g|0||240
lemongrass|Lemongrass|veg|F|ea:stalk|3|bunch|
makrut|Makrut lime leaves|veg|F|ea:leaf|10|pack|
chilli|Fresh red chilli|veg|F|ea|0||
green-chilli|Fresh green chilli|veg|F|ea|0||
spring-onion|Spring onion|veg|F|ea:stalk|7|bunch|
coriander|Coriander|veg|F|ea:bunch|1|bunch|
thai-basil|Thai basil|veg|F|ea:bunch|1|bunch|
basil|Basil|veg|F|ea:bunch|1|bunch|
mint|Mint|veg|F|ea:bunch|1|bunch|
parsley|Parsley|veg|F|ea:bunch|1|bunch|
dill|Dill|veg|F|ea:bunch|1|bunch|
rosemary|Rosemary|veg|F|ea:sprig|6|bunch|
thyme|Thyme|veg|F|ea:sprig|12|bunch|
sage|Sage|veg|F|ea:bunch|1|bunch|
curry-leaves|Curry leaves|veg|F|ea:sprig|4|pack|
carrot|Carrot|veg|F|ea|0||
celery|Celery|veg|F|ea:stalk|10|bunch|
potato|Potatoes|veg|F|g|0||
sweet-potato|Sweet potato|veg|F|g|0||
pumpkin|Pumpkin|veg|F|g|0||
capsicum|Red capsicum|veg|F|ea|0||
green-capsicum|Green capsicum|veg|F|ea|0||
zucchini|Zucchini|veg|F|ea|0||
eggplant|Eggplant|veg|F|ea|0||
broccoli|Broccoli|veg|F|ea:head|1|head|
broccolini|Broccolini|veg|F|ea:bunch|1|bunch|
gai-lan|Gai lan (Chinese broccoli)|veg|F|ea:bunch|1|bunch|
bok-choy|Bok choy|veg|F|ea:bunch|1|bunch|
cauliflower|Cauliflower|veg|F|ea:head|1|head|
cabbage|Green cabbage|veg|F|g|0||
red-cabbage|Red cabbage|veg|F|g|0||
wombok|Wombok (Chinese cabbage)|veg|F|g|0||
bean-sprouts|Bean sprouts|veg|F|g|250|bag|
snow-peas|Snow peas|veg|F|g|0||
green-beans|Green beans|veg|F|g|0||
mushroom|Mushrooms|veg|F|g|0||
shiitake|Fresh shiitake mushrooms|veg|F|g|0||
spinach|Baby spinach|veg|F|g|120|bag|
kale|Kale|veg|F|ea:bunch|1|bunch|
water-spinach|Water spinach (kangkong)|veg|F|ea:bunch|1|bunch|
tomato|Tomatoes|veg|F|ea|0||
cherry-tomato|Cherry tomatoes|veg|F|g|250|punnet|
cucumber|Cucumber|veg|F|ea|0||
avocado|Avocado|veg|F|ea|0||
cos|Cos lettuce|veg|F|ea|1|head|
lettuce|Butter or iceberg lettuce|veg|F|ea|1|head|
rocket|Rocket|veg|F|g|120|bag|
corn-cob|Corn cobs|veg|F|ea|0||
fennel|Fennel bulb|veg|F|ea|0||
leek|Leek|veg|F|ea|0||
daikon|Daikon|veg|F|g|0||
asparagus|Asparagus|veg|F|ea:bunch|1|bunch|
okra|Okra|veg|F|g|0||
lemon|Lemon|veg|F|ea|0||
lime|Lime|veg|F|ea|0||
orange|Orange|veg|F|ea|0||
apple|Apple|veg|F|ea|0||
mango|Mango|veg|F|ea|0||
pineapple|Pineapple pieces, tinned|pantry|P|g|440|tin|
tofu-firm|Firm tofu|veg|F|g|450|pack|
tofu-silken|Silken tofu|veg|F|g|300|pack|
tofu-puffs|Fried tofu puffs|asian|F|g|200|pack|
noodles-hokkien|Hokkien noodles|asian|F|g|450|pack|
noodles-rice-fresh|Fresh wide rice noodles|asian|F|g|500|pack|
kimchi|Kimchi|asian|P|g|400|jar|240
wonton-wrappers|Wonton or gow gee wrappers|asian|F|ea|30|pack|
milk|Milk|dairy|F|ml|1000|carton|
cream|Thickened cream|dairy|F|ml|300|tub|
sour-cream|Sour cream|dairy|F|g|250|tub|240
yoghurt|Greek yoghurt|dairy|F|g|500|tub|250
butter|Butter|dairy|P|g|250|block|230
egg|Eggs|dairy|F|ea|12|dozen|
parmesan|Parmesan|dairy|P|g|200|wedge|100
mozzarella|Mozzarella, shredded|dairy|F|g|450|bag|110
bocconcini|Fresh mozzarella or bocconcini|dairy|F|g|220|tub|
cheddar|Tasty cheese|dairy|P|g|500|block|110
ricotta|Ricotta|dairy|F|g|500|tub|250
feta|Feta|dairy|F|g|200|block|150
halloumi|Halloumi|dairy|P|g|180|block|
paneer|Paneer|dairy|F|g|200|block|
mascarpone|Mascarpone|dairy|F|g|250|tub|240
cream-cheese|Cream cheese|dairy|F|g|250|block|240
bread|Crusty bread|bakery|F|ea:loaf|1|loaf|
burger-buns|Burger buns|bakery|F|ea|6|pack|
hoagie|Long bread rolls (bánh mì style)|bakery|F|ea|0||
naan|Naan|bakery|F|ea|4|pack|
pita|Pita or flatbread|bakery|F|ea|6|pack|
tortillas|Flour tortillas|bakery|P|ea|10|pack|
peas|Frozen peas|frozen|P|g|500|bag|150
corn|Frozen corn|frozen|P|g|500|bag|150
edamame|Frozen shelled edamame|frozen|P|g|500|bag|150
puff-pastry|Frozen puff pastry|frozen|P|ea:sheet|5|pack|
roti|Frozen roti|frozen|P|ea|5|pack|
udon|Frozen udon noodles|frozen|P|g|1000|pack|
dumplings|Frozen dumplings or wontons|frozen|P|g|500|bag|
rice|Jasmine rice|pantry|P|g|2000|bag|200
basmati|Basmati rice|pantry|P|g|1000|bag|200
sushi-rice|Sushi rice|pantry|P|g|1000|bag|210
arborio|Arborio rice|pantry|P|g|500|pack|200
spaghetti|Spaghetti|pantry|P|g|500|pack|
penne|Penne or rigatoni|pantry|P|g|500|pack|
fettuccine|Fettuccine|pantry|P|g|500|pack|
short-pasta|Short pasta (shells, orecchiette)|pantry|P|g|500|pack|
macaroni|Macaroni|pantry|P|g|500|pack|
risoni|Risoni (orzo)|pantry|P|g|500|pack|
lasagne-sheets|Lasagne sheets, dried|pantry|P|g|250|box|
gnocchi|Potato gnocchi|pantry|P|g|500|pack|
couscous|Couscous|pantry|P|g|500|pack|190
canned-tomato|Crushed tomatoes|pantry|P|ea:tin|1|400 g tin|
passata|Tomato passata|pantry|P|ml|700|bottle|
tomato-paste|Tomato paste|pantry|P|g|140|tub|260
chicken-stock|Chicken stock|pantry|P|ml|1000|carton|
beef-stock|Beef stock|pantry|P|ml|1000|carton|
veg-stock|Vegetable stock|pantry|P|ml|1000|carton|
chickpeas|Chickpeas|pantry|P|ea:tin|1|400 g tin|
black-beans|Black beans|pantry|P|ea:tin|1|400 g tin|
kidney-beans|Red kidney beans|pantry|P|ea:tin|1|400 g tin|
white-beans|Cannellini beans|pantry|P|ea:tin|1|400 g tin|
lentils|Brown lentils|pantry|P|ea:tin|1|400 g tin|
red-lentils|Red lentils, dried|pantry|P|g|500|pack|200
tuna|Tuna in oil|pantry|P|ea:tin|1|185 g tin|
anchovies|Anchovies|pantry|P|ea:fillet|10|tin|
olives|Olives|pantry|P|g|350|jar|150
capers|Capers|pantry|P|g|110|jar|140
sundried-tomato|Sun-dried tomatoes|pantry|P|g|280|jar|150
pesto|Basil pesto|pantry|P|g|190|jar|240
dijon|Dijon mustard|pantry|P|g|200|jar|250
mayo|Mayonnaise|pantry|P|g|400|jar|230
tomato-sauce|Tomato sauce|pantry|P|ml|500|bottle|
bbq-sauce|BBQ sauce|pantry|P|ml|500|bottle|
worcestershire|Worcestershire sauce|pantry|P|ml|250|bottle|
sriracha|Sriracha|asian|P|ml|435|bottle|
honey|Honey|pantry|P|g|400|jar|350
peanut-butter|Peanut butter, smooth|pantry|P|g|375|jar|260
peanuts|Roasted peanuts|pantry|P|g|250|bag|150
cashews|Roasted cashews|pantry|P|g|200|bag|150
pine-nuts|Pine nuts|pantry|P|g|75|pack|150
almond-meal|Almond meal|pantry|P|g|200|pack|110
raisins|Sultanas|pantry|P|g|300|pack|160
panko|Panko breadcrumbs|pantry|P|g|200|pack|60
flour|Plain flour|pantry|S|g|1000|bag|150
cornflour|Cornflour|pantry|P|g|300|pack|130
rice-flour|Rice flour|asian|P|g|500|bag|150
sugar|White sugar|pantry|S|g|1000|bag|220
brown-sugar|Brown sugar|pantry|P|g|500|bag|200
oil|Cooking oil (neutral)|pantry|S|ml|750|bottle|
olive-oil|Olive oil|pantry|S|ml|750|bottle|
white-vinegar|White vinegar|pantry|P|ml|750|bottle|
red-wine-vinegar|Red wine vinegar|pantry|P|ml|500|bottle|
balsamic|Balsamic vinegar|pantry|P|ml|250|bottle|
red-wine|Red wine|pantry|P|ml|750|bottle|
white-wine|Dry white wine|pantry|P|ml|750|bottle|
taco-shells|Taco shells|pantry|P|ea|12|box|
corn-chips|Corn chips|pantry|P|g|230|bag|
chipotle|Chipotle in adobo|pantry|P|g|200|tin|250
soy|Soy sauce, all-purpose|asian|P|ml|500|bottle|
dark-soy|Dark soy sauce|asian|P|ml|500|bottle|
kecap-manis|Kecap manis (sweet soy)|asian|P|ml|275|bottle|
oyster-sauce|Oyster sauce|asian|P|ml|255|bottle|
hoisin|Hoisin sauce|asian|P|ml|240|jar|
fish-sauce|Fish sauce|asian|P|ml|300|bottle|
sesame-oil|Sesame oil|asian|P|ml|150|bottle|
shaoxing|Shaoxing wine|asian|P|ml|640|bottle|
rice-vinegar|Rice vinegar|asian|P|ml|250|bottle|
black-vinegar|Chinese black vinegar|asian|P|ml|550|bottle|
mirin|Mirin|asian|P|ml|400|bottle|
sake|Cooking sake|asian|P|ml|375|bottle|
miso|White miso paste|asian|P|g|400|tub|270
dashi|Dashi powder|asian|P|g|40|pack|130
gochujang|Gochujang|asian|P|g|500|tub|280
gochugaru|Gochugaru (Korean chilli flakes)|asian|P|g|200|bag|100
doubanjiang|Doubanjiang (chilli bean paste)|asian|P|g|240|jar|270
black-bean-sauce|Black bean garlic sauce|asian|P|g|240|jar|270
chilli-oil|Chilli crisp oil|asian|P|g|210|jar|220
sweet-chilli|Sweet chilli sauce|asian|P|ml|500|bottle|
sambal|Sambal oelek|asian|P|g|200|jar|250
shrimp-paste|Shrimp paste (belacan)|asian|P|g|200|block|250
tamarind|Tamarind puree|asian|P|g|220|jar|270
coconut-milk|Coconut milk|asian|P|ea:tin|1|400 ml tin|
red-curry-paste|Thai red curry paste|asian|P|g|400|tub|260
green-curry-paste|Thai green curry paste|asian|P|g|400|tub|260
massaman-paste|Massaman curry paste|asian|P|g|400|tub|260
panang-paste|Panang curry paste|asian|P|g|400|tub|260
laksa-paste|Laksa paste|asian|P|g|185|jar|260
rendang-paste|Rendang curry paste|asian|P|g|185|jar|260
curry-roux|Japanese curry roux|asian|P|g|220|box|
palm-sugar|Palm sugar|asian|P|g|250|pack|200
sesame-seeds|Sesame seeds|asian|P|g|100|pack|140
nori|Nori sheets|asian|P|ea:sheet|10|pack|
tonkatsu-sauce|Tonkatsu sauce|asian|P|ml|300|bottle|
dried-shiitake|Dried shiitake mushrooms|asian|P|g|80|pack|
rice-noodles|Dried flat rice noodles (pad Thai)|asian|P|g|400|pack|
vermicelli|Rice vermicelli|asian|P|g|400|pack|
glass-noodles|Glass noodles|asian|P|g|250|pack|
egg-noodles|Dried egg noodles|asian|P|g|400|pack|
ramen|Ramen noodles|asian|P|g|360|pack|
soba|Soba noodles|asian|P|g|270|pack|
rice-paper|Rice paper sheets|asian|P|ea:sheet|30|pack|
rice-cakes|Korean rice cakes (tteok)|asian|P|g|500|pack|
bamboo|Bamboo shoots, sliced|asian|P|g|225|tin|
water-chestnuts|Water chestnuts|asian|P|g|225|tin|
baby-corn|Baby corn|asian|P|g|400|tin|
fried-shallots|Fried shallots|asian|P|g|200|tub|60
candlenuts|Candlenuts (or macadamias)|asian|P|g|100|pack|130
black-pepper|Black pepper|spice|S|g|50|jar|110
white-pepper|White pepper|spice|P|g|35|jar|110
sichuan-pepper|Sichuan peppercorns|spice|P|g|30|jar|80
five-spice|Chinese five spice|spice|P|g|30|jar|110
star-anise|Star anise|spice|P|ea|12|jar|
cinnamon|Cinnamon sticks|spice|P|ea|6|jar|
cardamom|Cardamom pods|spice|P|ea|40|jar|
cloves|Whole cloves|spice|P|ea|60|jar|
bay|Bay leaves|spice|P|ea|20|pack|
cumin|Ground cumin|spice|P|g|35|jar|110
cumin-seeds|Cumin seeds|spice|P|g|35|jar|110
coriander-ground|Ground coriander|spice|P|g|30|jar|90
turmeric|Ground turmeric|spice|P|g|35|jar|140
garam-masala|Garam masala|spice|P|g|35|jar|110
curry-powder|Curry powder|spice|P|g|50|jar|110
chilli-powder|Chilli powder|spice|P|g|35|jar|120
chilli-flakes|Chilli flakes|spice|P|g|25|jar|90
paprika|Sweet paprika|spice|P|g|40|jar|110
smoked-paprika|Smoked paprika|spice|P|g|40|jar|110
cayenne|Cayenne pepper|spice|P|g|35|jar|110
oregano|Dried oregano|spice|P|g|15|jar|50
mixed-herbs|Dried Italian herbs|spice|P|g|15|jar|50
fennel-seeds|Fennel seeds|spice|P|g|30|jar|100
mustard-seeds|Mustard seeds|spice|P|g|45|jar|160
garlic-powder|Garlic powder|spice|P|g|50|jar|140
onion-powder|Onion powder|spice|P|g|50|jar|120
allspice|Ground allspice|spice|P|g|30|jar|100
cinnamon-ground|Ground cinnamon|spice|P|g|30|jar|120
nutmeg|Ground nutmeg|spice|P|g|30|jar|110
sumac|Sumac|spice|P|g|35|jar|120
kasuri-methi|Dried fenugreek leaves|spice|P|g|25|pack|30
furikake|Furikake seasoning|asian|P|g|50|jar|120
tahini|Tahini|pantry|P|g|385|jar|250
pickled-ginger|Pickled ginger|asian|P|g|190|jar|200
harissa|Harissa paste|pantry|P|g|190|jar|250
gherkins|Dill pickles|pantry|P|g|500|jar|150
baking-powder|Baking powder|pantry|P|g|125|tub|200
duck-leg|Duck legs (marylands)|meat|F|ea|0||
vodka|Vodka|pantry|P|ml|700|bottle|
osso-buco|Veal or beef osso buco|meat|F|g|0||
spinach-frozen|Frozen chopped spinach|frozen|P|g|250|pack|
yeast|Instant dried yeast|pantry|P|g|56|pack|150
marsala|Dry Marsala wine|pantry|P|ml|750|bottle|
artichokes|Artichoke hearts in oil|pantry|P|g|280|jar|
bicarb|Bicarb soda|pantry|P|g|350|tub|220
dried-chilli|Dried red chillies, whole|asian|P|ea|60|pack|
char-siu|Chinese BBQ pork (char siu)|meat|F|g|0||
soda-water|Soda water, plain|pantry|P|ml|1250|bottle|
creamed-corn|Creamed corn|pantry|P|ea:tin|1|420 g tin|
duck-pancakes|Peking duck pancakes|frozen|P|ea|20|pack|
fried-noodles|Crunchy fried noodles|asian|P|g|100|pack|
tuna-sashimi|Sashimi-grade tuna|sea|F|g|0||
yellow-curry-paste|Thai yellow curry paste|asian|P|g|400|tub|260
coconut-water|Coconut water|pantry|P|ml|1000|carton|
beef-bones|Beef soup bones|meat|F|g|0||
pork-bones|Pork soup bones|meat|F|g|0||
coriander-seeds|Coriander seeds|spice|P|g|30|jar|80
spring-roll-wrappers|Spring roll wrappers|frozen|P|ea|40|pack|
desiccated-coconut|Desiccated coconut|pantry|P|g|250|bag|85
pate|Liver pâté|dairy|F|g|100|tub|
split-peas|Yellow split peas (or chana dal)|pantry|P|g|500|pack|200
urad-dal|Whole black urad dal|pantry|P|g|500|pack|200
fenugreek-seeds|Fenugreek seeds|spice|P|g|50|jar|180
mango-chutney|Mango chutney|pantry|P|g|300|jar|280
tikka-paste|Tikka curry paste|pantry|P|g|280|jar|260
dried-apricots|Dried apricots|pantry|P|g|200|pack|150
beer|Pale beer|pantry|P|ml|375|can|
veg-oyster-sauce|Vegetarian (mushroom) oyster sauce|asian|P|ml|350|bottle|
rock-salt|Rock salt|pantry|P|g|500|bag|
ham-hock|Smoked ham hock|meat|F|g|0||
ham|Leg ham, sliced|meat|F|g|0||
tortellini|Fresh cheese tortellini|dairy|F|g|600|pack|
pecorino|Pecorino romano|dairy|P|g|200|wedge|100
provolone|Provolone, mild|dairy|F|g|200|pack|
gruyere|Gruyere (or Swiss cheese)|dairy|F|g|200|block|110
pearl-barley|Pearl barley|pantry|P|g|500|pack|200
lentils-dried|Brown lentils, dried|pantry|P|g|500|pack|200
corned-beef|Corned silverside|meat|F|g|0||
achiote-paste|Achiote paste|pantry|P|g|100|pack|260
saffron|Saffron threads|spice|P|g|1|pack|
green-papaya|Green papaya|veg|F|g|0||
besan|Chickpea flour (besan)|pantry|P|g|500|bag|120
wood-ear|Dried wood ear mushrooms|asian|P|g|50|pack|
red-bean-curd|Red fermented bean curd|asian|P|g|300|jar|240
bean-curd-sticks|Dried bean curd sticks (foo jook)|asian|P|g|200|pack|
doenjang|Doenjang (Korean soybean paste)|asian|P|g|500|tub|280
chunjang|Chunjang (Korean black bean paste)|asian|P|g|300|tub|270
lotus-root|Frozen sliced lotus root|frozen|P|g|500|bag|
filo|Filo pastry|dairy|F|ea:sheet|18|pack|
shortcrust|Frozen shortcrust pastry|frozen|P|ea:sheet|5|pack|
smoked-fish|Smoked cod or haddock|sea|F|g|0||
polenta|Fine polenta (cornmeal)|pantry|P|g|500|pack|160
`;
