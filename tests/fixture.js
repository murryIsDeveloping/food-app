/* A small, fixed set for the tests, so they never depend on the real recipe files. */
window.RAW_INGREDIENTS = `
beef-mince|Beef mince|meat|F|g|0||
pork-mince|Pork mince|meat|F|g|0||
beef-chuck|Beef chuck (or gravy beef)|meat|F|g|0||
chicken-thigh|Chicken thigh fillets|meat|F|g|0||
prawns|Prawns, peeled|sea|F|g|0||
onion|Brown onion|veg|P|ea|0||
garlic|Garlic|veg|P|ea:clove|10|bulb|
coriander|Coriander|veg|F|ea:bunch|1|bunch|
thai-basil|Thai basil|veg|F|ea:bunch|1|bunch|
lime|Lime|veg|F|ea|0||
bean-sprouts|Bean sprouts|veg|F|g|250|bag|
cream|Thickened cream|dairy|F|ml|300|tub|
rice|Jasmine rice|pantry|P|g|2000|bag|200
spaghetti|Spaghetti|pantry|P|g|500|pack|
canned-tomato|Crushed tomatoes|pantry|P|ea:tin|1|400 g tin|
tomato-paste|Tomato paste|pantry|P|g|140|tub|260
soy|Soy sauce, all-purpose|asian|P|ml|500|bottle|
fish-sauce|Fish sauce|asian|P|ml|300|bottle|
coconut-milk|Coconut milk|asian|P|ea:tin|1|400 ml tin|
cumin|Ground cumin|spice|P|g|35|jar|110
olive-oil|Olive oil|pantry|S|ml|750|bottle|
`;
window.RAW_RECIPES = [String.raw`
# Bolognese | it | pasta | 60 | zyk | beef
@ https://example.com/bolognese
800g beef-mince, 1 onion, 4 garlic, 2 canned-tomato, 3tbsp tomato-paste, 2tbsp olive-oil >> 500g spaghetti
- Soften onion and garlic in oil.
- Brown mince. Add tomato, simmer 40 min.
- Toss with spaghetti.
~ Freeze the sauce only.
# Pork Basil Stir-fry | th | stirfry | 20 | qs | pork
@ https://example.com/basil
700g pork-mince, 1 thai-basil, 4 garlic, 2tbsp fish-sauce, 1tbsp soy, 1 lime >> 400g rice
- Fry garlic.
- Add mince and sauces.
- Toss through basil and lime.
# Pork Larb | th | salad | 25 | f | pork
@ https://example.com/larb
700g pork-mince, 0.5 coriander, 2 lime, 3tbsp fish-sauce >> 400g rice
- Cook mince.
- Dress.
- Top with coriander.
# Coconut Chicken Curry | in | curry | 40 | z | chicken
@ https://example.com/curry
! 480 | Marinate overnight
800g chicken-thigh, 2 coconut-milk, 2tsp cumin, 0.5 coriander, 1 onion >> 400g rice
- Fry onion and cumin.
- Add chicken and coconut milk, simmer 20 min.
- Top with coriander.
~ Freezes well.
`, String.raw`
# Beef Stew | au | stew | 45 | zyw | beef
@ https://example.com/stew
% low 8 | high 4 | Skip the browning. Halve the stock.
1000g beef-chuck, 2 onion, 2 canned-tomato, 60ml soy
- Brown beef.
- Add the rest and simmer 2 h.
- Season and serve.
~ Freezes well.
# Prawn Noodles | vn | noodle | 25 | q | prawn
@ https://example.com/prawn
! 60 | Soak the noodles
600g prawns, 250g bean-sprouts, 1 lime, 0.5 coriander
- Soak.
- Fry prawns.
- Toss.
# Chilli Beef | mx | stew | 50 | z | beef
@ https://example.com/chilli
800g beef-mince, 1 onion, 2 canned-tomato, 3tsp cumin, 0.5 coriander >> 400g rice
- Brown beef.
- Simmer.
- Serve.
~ Freezes well.
# Second Spaghetti Bolognese | it | pasta | 50 | z | beef
@ https://example.com/bol2
700g beef-mince, 1 onion, 4 garlic, 2 canned-tomato >> 500g spaghetti
- Brown.
- Simmer.
- Serve.
~ Freezes well.
# Broken Entry | it | pasta | 50 | z | beef
@ https://example.com/broken
lots of mince
# Mystery Dish | zz | blob | 30 || beef
800g beef-mince, 2 dragonfruit-powder
- Cook it.
- Rest it.
- Eat it.
`];
