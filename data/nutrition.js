/* Energy estimates for calories per serve. See docs/CALORIES-BRIEF.md.
   id | kcal per 100 g, per 100 ml or for ONE item, following each ingredient's base unit; as bought.
   Bone-in cuts count the edible part of the bought weight. Bones and ham hock count only what ends up in the pot.
   Wine, sake, Shaoxing, beer and vodka are lowered for alcohol that cooks off.
   Sources: Australian Food Composition Database Release 3, USDA SR Legacy, product labels. */
window.RAW_NUTRITION = String.raw`
beef-mince | 183
pork-mince | 179
chicken-mince | 140
lamb-mince | 170
chicken-thigh | 120
chicken-breast | 105
chicken-bone-in | 175
chicken-drumstick | 105
chicken-wings | 130
chicken-whole | 2400
beef-chuck | 180
beef-steak | 137
beef-brisket | 230
beef-sliced | 230
beef-ribs | 220
pork-belly | 307
pork-shoulder | 190
pork-fillet | 105
pork-chops | 155
pork-ribs | 190
lamb-diced | 190
lamb-leg | 160
lamb-shanks | 430
duck-breast | 280
sausages | 240
italian-sausage | 270
chorizo | 290
bacon | 280
pancetta | 320
prosciutto | 280
lap-cheong | 480
prawns | 91
white-fish | 95
salmon | 231
squid | 78
mussels | 30
marinara-mix | 90
onion | 45
red-onion | 42
shallot | 10
garlic | 4
ginger | 32
galangal | 40
turmeric-fresh | 40
lemongrass | 4
makrut | 0
chilli | 6
green-chilli | 6
spring-onion | 5
coriander | 15
thai-basil | 8
basil | 8
mint | 12
parsley | 15
dill | 12
rosemary | 1
thyme | 1
sage | 8
curry-leaves | 1
carrot | 38
celery | 8
potato | 60
sweet-potato | 65
pumpkin | 34
capsicum | 45
green-capsicum | 27
zucchini | 30
eggplant | 70
broccoli | 90
broccolini | 50
gai-lan | 50
bok-choy | 35
cauliflower | 190
cabbage | 22
red-cabbage | 28
wombok | 11
bean-sprouts | 22
snow-peas | 35
green-beans | 24
mushroom | 25
shiitake | 34
spinach | 16
kale | 55
water-spinach | 55
tomato | 22
cherry-tomato | 22
cucumber | 32
avocado | 230
cos | 45
lettuce | 45
rocket | 22
corn-cob | 125
fennel | 50
leek | 50
daikon | 18
asparagus | 30
okra | 27
lemon | 12
lime | 8
orange | 60
apple | 80
mango | 115
pineapple | 50
tofu-firm | 130
tofu-silken | 58
tofu-puffs | 270
noodles-hokkien | 165
noodles-rice-fresh | 140
kimchi | 20
wonton-wrappers | 25
milk | 66
cream | 350
sour-cream | 338
yoghurt | 115
butter | 734
egg | 66
parmesan | 380
mozzarella | 295
bocconcini | 247
cheddar | 403
ricotta | 152
feta | 260
halloumi | 305
paneer | 330
mascarpone | 400
cream-cheese | 339
bread | 1100
burger-buns | 200
hoagie | 260
naan | 260
pita | 190
tortillas | 130
peas | 70
corn | 93
edamame | 115
puff-pastry | 560
roti | 250
udon | 127
dumplings | 190
rice | 345
basmati | 345
sushi-rice | 345
arborio | 345
spaghetti | 350
penne | 350
fettuccine | 350
short-pasta | 350
macaroni | 350
risoni | 350
lasagne-sheets | 350
gnocchi | 160
couscous | 364
canned-tomato | 90
passata | 30
tomato-paste | 66
chicken-stock | 5
beef-stock | 5
veg-stock | 5
chickpeas | 270
black-beans | 240
kidney-beans | 250
white-beans | 235
lentils | 210
red-lentils | 326
tuna | 260
anchovies | 7
olives | 180
capers | 30
sundried-tomato | 210
pesto | 390
dijon | 130
mayo | 650
tomato-sauce | 109
bbq-sauce | 196
worcestershire | 91
sriracha | 105
honey | 290
peanut-butter | 605
peanuts | 625
cashews | 605
pine-nuts | 699
almond-meal | 570
raisins | 300
panko | 370
flour | 353
cornflour | 348
rice-flour | 343
sugar | 382
brown-sugar | 371
oil | 814
olive-oil | 812
white-vinegar | 16
red-wine-vinegar | 18
balsamic | 80
red-wine | 30
white-wine | 28
taco-shells | 60
corn-chips | 491
chipotle | 90
soy | 52
dark-soy | 100
kecap-manis | 290
oyster-sauce | 137
hoisin | 238
fish-sauce | 55
sesame-oil | 814
shaoxing | 45
rice-vinegar | 20
black-vinegar | 30
mirin | 169
sake | 45
miso | 198
dashi | 230
gochujang | 210
gochugaru | 300
doubanjiang | 130
black-bean-sauce | 160
chilli-oil | 640
sweet-chilli | 205
sambal | 60
shrimp-paste | 110
tamarind | 150
coconut-milk | 700
red-curry-paste | 140
green-curry-paste | 120
massaman-paste | 185
panang-paste | 156
laksa-paste | 180
rendang-paste | 220
curry-roux | 470
palm-sugar | 380
sesame-seeds | 626
nori | 8
tonkatsu-sauce | 135
dried-shiitake | 296
rice-noodles | 360
vermicelli | 355
glass-noodles | 345
egg-noodles | 364
ramen | 350
soba | 350
rice-paper | 32
rice-cakes | 223
bamboo | 17
water-chestnuts | 52
baby-corn | 26
fried-shallots | 510
candlenuts | 710
black-pepper | 251
white-pepper | 296
sichuan-pepper | 300
five-spice | 340
star-anise | 0
cinnamon | 0
cardamom | 1
cloves | 0
bay | 0
cumin | 375
cumin-seeds | 375
coriander-ground | 310
turmeric | 312
garam-masala | 340
curry-powder | 310
chilli-powder | 290
chilli-flakes | 318
paprika | 282
smoked-paprika | 282
cayenne | 318
oregano | 265
mixed-herbs | 265
fennel-seeds | 345
mustard-seeds | 508
garlic-powder | 331
onion-powder | 341
allspice | 263
cinnamon-ground | 247
nutmeg | 510
sumac | 300
kasuri-methi | 320
furikake | 400
tahini | 649
pickled-ginger | 50
harissa | 110
gherkins | 20
baking-powder | 87
duck-leg | 500
vodka | 72
osso-buco | 100
spinach-frozen | 25
yeast | 300
marsala | 85
artichokes | 120
bicarb | 0
dried-chilli | 2
char-siu | 230
soda-water | 0
creamed-corn | 300
duck-pancakes | 33
fried-noodles | 471
tuna-sashimi | 108
yellow-curry-paste | 130
coconut-water | 18
beef-bones | 8
pork-bones | 25
coriander-seeds | 310
spring-roll-wrappers | 40
desiccated-coconut | 664
pate | 300
split-peas | 341
urad-dal | 330
fenugreek-seeds | 300
mango-chutney | 230
tikka-paste | 200
dried-apricots | 232
beer | 25
veg-oyster-sauce | 110
rock-salt | 0
ham-hock | 75
ham | 112
tortellini | 290
pecorino | 385
provolone | 351
gruyere | 405
pearl-barley | 340
lentils-dried | 322
corned-beef | 165
achiote-paste | 140
saffron | 310
green-papaya | 28
besan | 335
wood-ear | 280
red-bean-curd | 130
bean-curd-sticks | 480
doenjang | 185
chunjang | 180
lotus-root | 70
filo | 64
shortcrust | 790
smoked-fish | 90
polenta | 340
`;
/* Recipe Name | ingredient-id | share eaten (0 to 1), where much of it is left in the pan, pot or bin. */
window.RAW_NUTRITION_EATEN = String.raw`
Chicken Karaage | oil | 0.1
Chicken Parmigiana | oil | 0.16
Crispy Honey Prawns | oil | 0.13
Crispy Mongolian Beef | oil | 0.45
Crispy Mongolian Beef | cornflour | 0.75
Sweet and Sour Pork | oil | 0.13
Sweet and Sour Pork | cornflour | 0.85
Taiwanese Popcorn Chicken | oil | 0.1
Taiwanese Popcorn Chicken | cornflour | 0.7
Chinese Lemon Chicken | oil | 0.1
Chinese Lemon Chicken | cornflour | 0.9
Crispy Pork and Prawn Spring Rolls (Cha Gio) | oil | 0.11
Lumpiang Shanghai | oil | 0.15
Dakgangjeong (Sticky Korean Fried Chicken) | oil | 0.1
Fried Tofu in Tomato Sauce (Dau Sot Ca Chua) | oil | 0.33
Sichuan Home-Style Tofu | oil | 0.33
Salt and Pepper Tofu | oil | 0.6
Salt and Pepper Squid | oil | 0.09
Salt and Pepper Squid | flour | 0.7
Salt and Pepper Squid | rice-flour | 0.7
Chicken Katsu Curry | oil | 0.18
Tonkatsu with Cabbage | oil | 0.16
Tonkatsu with Cabbage | panko | 0.85
Pork and Potato Korokke | oil | 0.15
Haemul Pajeon (Seafood Pancakes) | oil | 0.8
Hong Kong Baked Pork Chop Rice | oil | 0.6
Lion's Head Meatballs | oil | 0.08
Malai Kofta | oil | 0.22
Malaysian Butter Prawns | oil | 0.17
Chicken Biryani | oil | 0.28
Beer Battered Fish and Chips | oil | 0.09
Cha Ca (Turmeric Dill Fish) | oil | 0.7
Sichuan Boiled Fish (Shui Zhu Yu) | oil | 0.4
Telur Balado (Eggs in Chilli Sambal) | oil | 0.5
Thai Fish Cakes | oil | 0.5
Thai Omelette with Rice (Kai Jeow) | oil | 0.8
Di San Xian (Potato, Eggplant and Capsicum) | oil | 0.85
Soy Sauce Chicken | sugar | 0.08
Soy Sauce Chicken | soy | 0.1
Soy Sauce Chicken | dark-soy | 0.1
Soy Sauce Chicken | shaoxing | 0.1
Crispy Shredded Soy Chicken | brown-sugar | 0.25
Crispy Shredded Soy Chicken | soy | 0.25
Crispy Shredded Soy Chicken | shaoxing | 0.25
Crispy Shredded Soy Chicken | black-vinegar | 0.25
LA Galbi (Grilled Short Ribs) | beef-ribs | 0.85
LA Galbi (Grilled Short Ribs) | soy | 0.5
LA Galbi (Grilled Short Ribs) | sugar | 0.5
LA Galbi (Grilled Short Ribs) | honey | 0.5
LA Galbi (Grilled Short Ribs) | mirin | 0.5
LA Galbi (Grilled Short Ribs) | sesame-oil | 0.5
Galbijjim (Braised Short Ribs) | beef-ribs | 0.9
Galbitang (Korean Beef Rib Soup) | beef-ribs | 0.85
Beef Kare Kare | beef-ribs | 0.9
Porchetta with Pan Gravy | pork-belly | 0.8
Crispy Five-Spice Pork Belly | pork-belly | 0.85
Twice-Cooked Pork | pork-belly | 0.9
Bossam (Boiled Pork Wraps) | pork-belly | 0.85
Bossam (Boiled Pork Wraps) | beer | 0.1
Bossam (Boiled Pork Wraps) | doenjang | 0.2
Kakuni (Braised Pork Belly) | pork-belly | 0.8
Northern Thai Pork Belly Curry (Gaeng Hang Lay) | pork-belly | 0.85
Burmese Pork Curry | pork-belly | 0.9
Crispy Duck Pancakes | duck-breast | 0.75
Crispy Duck Pancakes | shaoxing | 0.3
Duck Ragu | duck-leg | 0.55
Rosemary Roast Lamb with Gravy | lamb-leg | 0.9
Garlic Herb Roast Chicken | butter | 0.7
Miso Salmon | miso | 0.4
Miso Salmon | sugar | 0.6
Miso Salmon | mirin | 0.5
Miso Salmon | sake | 0.4
Thai Grilled Chicken (Gai Yang) | brown-sugar | 0.5
Thai Grilled Chicken (Gai Yang) | oil | 0.6
Chicken Inasal | brown-sugar | 0.4
Chicken Inasal | oil | 0.7
Dak Gomtang (Korean Chicken Soup) | chicken-whole | 0.75
Chicken Pho (Pho Ga) | chicken-bone-in | 0.8
Chicken Laksa | chicken-drumstick | 0.7
Braised Chicken Ragu | chicken-bone-in | 0.65
Chicken Noodle Soup | chicken-bone-in | 0.65
Chicken Cacciatore | chicken-bone-in | 0.9
Baked Italian Chicken with Potatoes | chicken-bone-in | 0.9
Bak Kut Teh | pork-ribs | 0.85
Pork Sinigang | pork-ribs | 0.9
Spicy Korean Pork Ribs | pork-ribs | 0.85
Hoisin Beef Stew with Udon | beef-chuck | 0.9
Thai-Style Peanut Pork | pork-shoulder | 0.85
Gochujang Pulled Pork | pork-shoulder | 0.85
Slow Cooker BBQ Pulled Pork | pork-shoulder | 0.85
Pork Carnitas Tacos | pork-shoulder | 0.85
Italian Pork with White Beans and Rosemary | pork-shoulder | 0.9
Sunday Gravy with Sausage and Beef | italian-sausage | 0.9
Yukgaejang (Spicy Shredded Beef Soup) | beef-brisket | 0.85
Beef Pho (Pho Bo) | beef-brisket | 0.85
Mexican Tamale Pie | beef-mince | 0.85
Glazed Meatloaf | beef-mince | 0.9
Pork and Potato Korokke | pork-mince | 0.9
Corn Chowder with Bacon | bacon | 0.75
Swedish Meatballs | oil | 0.6
Pork Saltimbocca | flour | 0.6
Pork Saltimbocca | olive-oil | 0.4
Fish with Lemon Butter Sauce | flour | 0.7
Aussie Beef Pie | shortcrust | 0.8
Aussie Beef Pie | puff-pastry | 0.75
Sticky BBQ Beef Brisket | beef-brisket | 0.85
`;
