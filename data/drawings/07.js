window.RAW_DRAWINGS = window.RAW_DRAWINGS || [];
window.RAW_DRAWINGS.push(String.raw`
# Pork Meatball Banh Mi
bg p=wave
board
banhmi : 300 222 1.3 -4
sprig : 196 206 .9 -16; 330 198 .9 10; 428 204 .85 24
chilli : 180 336 .8 -8
cucumber : 392 336 .95; 430 326 .95 14
# Lemongrass Pork Chops with Broken Rice (Com Tam)
bg p=check
plate c=#cfe3ea l=blue
rice w=108 h=66 u=1.35 : 226 208
ring : 184 166 1.2; 220 148 1.2; 250 176 1.2; 204 190 1.2
chop c=#b5642c : 322 224 1.15 -10; 322 278 1.15 -4
cucumber : 434 246 1.1; 444 268 1.1; 428 290 1.1
tomatowedge : 176 264 1.05 -6; 208 286 1.05 6
line c=#f3e2a0 w=6 d="M-34,-8L-24,-12M-4,-18L6,-16M20,2L30,-2M-18,10L-8,8" : 316 222 1.1; 314 278 1.1
# Crispy Prawn and Pork Pancakes (Banh Xeo)
bg p=round
leafmat
path c=#f3b52c d="M-162,-6C-150,-84-60,-108 10,-104C90,-104 156,-64 164,2C120,24 60,30 0,30C-70,30-130,20-162,-6Z" : 300 214
prawn : 196 240 .85 -30; 264 254 .9 -10; 344 254 .9 8; 412 234 .85 24
sprouts : 230 262 .95 -8; 304 268 1 4; 380 258 .95 12; 170 230 .7 -24
slice c=#e9a98a d=#b86a48 : 304 248 .6 -6; 232 242 .55 10; 382 240 .55 -14
path c=#ffcb45 d="M-172,2C-164,-88-70,-116 10,-112C98,-112 168,-72 174,0C120,34 60,44 0,44C-66,44-130,32-172,2Z" : 300 196
path ink=no c=#e29c24 d="M-169,4C-120,22-40,30 20,26C90,22 140,8 172,-10L172,1C120,32 60,41 0,41C-66,41-130,30-169,4Z" : 300 196
line c=#c97a1c w=7 d="M-110,-40q18,-14 34,-4M-40,-72q18,-10 36,0M50,-60q20,-6 34,8M-30,-20q18,-10 32,0M70,-14q16,-10 30,0M-96,4q14,-8 26,0" : 300 196
line c=white w=9 o=.6 d="M-144,-30C-126,-66-96,-82-66,-90" : 300 196
ring : 258 158 1.1; 338 172 1.1; 296 196 1.1; 390 180 1.1; 222 192 1.1
lettuce : 150 304 .8 -100
basil : 198 318 .85 -8; 238 330 .7 12
dip c=#e9a23c : 404 326 1
ring c=red : 384 320 .9; 402 328 .8; 426 320 .8
# Sour Fish Soup (Canh Chua Ca)
bg p=wave
def okra
path c=#5fa23c d="M-32,-9L22,-10L40,0L22,10L-32,9Z"
line c=#a9d873 w=4 d="M-24,0H26"
end
def okraring
path c=#5fa23c w=4 d="M0,-18L16,-7L11,13L-11,13L-16,-7Z"
path ink=no c=#e6f2bc d="M0,-11L9,-4L6,8L-6,8L-9,-4Z"
line c=#8fbf5a w=4 d="M-3,-2h.1M4,0h.1M0,5h.1"
end
bowl c=#3f8fae l=white
fill c=#f2c268 t=oil l=#ffeeb8
sprouts : 202 186 .9 -20; 398 238 .9 14
tomatowedge : 306 148 1.05 -4; 422 200 1.05 14
salmon c=#fff6e4 : 250 190 1.05 -10; 342 210 1.1 8
okra : 236 246 1.05 -14; 386 170 .95 22
tomatowedge : 306 256 1.1 -6
okraring : 186 218 1; 360 252 1; 268 226 .9
sprig : 296 186 .95 -8
ring c=red : 366 212 1.25; 346 194 1.2; 214 202 1.25
# Coconut Caramel Chicken
bg p=stripe
skillet c=#4b4f57
fill c=#a9581e t=oil l=#f0b060
thigh c=#cf7a30 : 226 190 -1.15 8; 372 188 1.15 4
drumstick c=#d98a3c : 300 236 1.3 2
line c=#ffdca0 w=7 o=.85 d="M-40,6C-24,14-8,8 4,14" : 212 274; 412 256 .7 -20
ring : 208 174 1.35; 244 196 1.35; 352 172 1.35; 392 194 1.35; 272 218 1.35; 312 246 1.35; 224 262 1.25; 268 290 1.25; 402 262 1.25
# Lemongrass Chilli Chicken (Ga Xao Xa Ot)
bg p=spot
plate c=#f7e6bf l=green
leafmat : 300 226 .78
rice w=78 h=52 : 204 208
chunk c=#e2a243 : 318 190 1.05 -8; 382 184 1.05 14; 428 216 1 24; 310 238 1.05 6
chunk c=#cf8430 : 368 232 1.15 -10; 412 262 1 14; 338 274 1 -6
onion c=ivory : 344 212 1 -10; 402 232 .9 20
chilli : 372 270 .9 -10; 356 170 .85 16
path c=#f0eba8 w=4 d="M-14,-4L12,-7L14,3L-12,7Z" : 306 186 1; 392 174 1 30; 320 248 1 30; 426 218 1 14; 372 228 1 -30; 330 278 1 10
sprig : 404 196 1 12; 306 262 .9 -14
# Quick Caramelised Pork Mince Bowls
bg p=wood
bowl c=#7a4a86 l=cream
rice w=168 h=78 u=1.1 : 300 208
mince c=#9c4a1c l=#e59a4e w=100 h=54 u=1.35 : 262 192
cucumber : 372 158 1.1; 392 176 1.1; 408 198 1.1
tomatowedge : 366 224 1.05 -10; 336 252 1.05 4
ring : 232 158 1.3; 270 148 1.3; 294 176 1.3; 250 186 1.3; 212 190 1.3; 290 206 1.3; 246 214 1.2
# Fried Tofu in Tomato Sauce (Dau Sot Ca Chua)
bg p=check
wide c=#f0e2c0 l=white
fill c=#d9432a l=#ff9a7a
tomatowedge : 186 200 .9 14; 410 180 .9 -14
cube c=#f6bf5c t=fried : 238 170 1.4; 308 152 1.4; 370 180 1.4; 230 232 1.4; 302 216 1.45; 378 240 1.4
tomatowedge : 304 268 1.05 -4
ring : 308 134 1.35; 238 152 1.35; 370 162 1.35; 304 196 1.35; 230 214 1.35; 378 222 1.35; 340 196 1.2; 266 196 1.2; 420 220 1.2
# Braised Caramel Fish (Ca Kho To)
bg p=wood
pot c=#8a4a30 l=#c98f6a
fill c=#5a240e t=oil l=#c8702e
salmon c=#d99348 l=#f7d9a4 : 236 172 1.05 -8; 366 176 1.05 8; 300 222 1.25 -2
line c=#7a3412 w=7 o=.8 d="M-52,6C-20,16 20,14 54,4" : 300 222 1.2
onion c=ivory : 196 222 .95 -10; 410 222 .95 14
chilli : 392 248 .85 10; 300 168 .8 -10
dots c=black n=16 w=6 l=1 in=300,210,100,36
greens : 302 212 1.05; 232 164 .8 -14; 372 170 .8 16
# Vietnamese Chicken Salad (Goi Ga)
bg p=round
wide c=#e8836a l=cream
mound t=shred c=#dfeeb0 l=#fbffe8 d=#9fc46c w=150 h=74 u=1.35 : 300 214
shreds : 206 202 1.1 -14; 394 208 1.1 14; 300 262 1.1 -4
slice c=#fff0d2 d=#dcae72 l=#e0bd88 : 258 166 1 -24; 326 160 1 10; 246 224 1 -8; 354 218 1 14; 300 196 1.05 -4
onion : 372 250 1.05 -24; 214 166 .95 -40
capsicum : 214 240 1 -30; 402 172 .95 50; 312 256 .85 12
basil : 346 188 .95 14; 262 238 .8 -20
pulse c=#e8b466 : 262 194 .8; 338 188 .8; 276 246 .8; 326 230 .8; 238 256 .75; 344 144 .75
# Pork Patties with Noodles and Herbs (Bun Cha)
bg p=stripe
platter c=#5f7f4a l=cream
noodles c=ricenoodle k=7 w=96 h=60 u=1.25 : 210 210
lettuce : 404 160 1 40; 436 198 1 66
patty c=#a85a28 : 324 186 .85 -8; 386 206 .85 8; 326 234 .9 4; 262 262 .85 -10
shreds : 430 252 1 -14; 412 270 .9 10
basil : 168 256 .9 -10; 288 162 .75 10
sprig : 206 280 .85 -14
dip c=#f0ae4a b=white : 352 300 1.25
shreds c=#ff9a3d : 352 292 .5
ring c=red : 324 290 1; 344 302 .9; 382 296 1
# Vietnamese Chicken Curry (Ca Ri Ga)
bg p=check
baguette : 420 120 1.15 28; 346 92 1.15 -6
bowl c=white l=#e9dcc0 d=#d9c7a6
fill c=#f0a63c t=oil l=#ffdf9a
chunk c=#d99a4a : 236 176 1.1 -8; 350 170 1.05 10; 300 226 1.15
potato : 294 164 1.05 8; 206 220 1 -10; 384 220 1.1 12
carrot : 330 198 1.05; 252 216 1.05; 402 184 1; 336 256 1.05
bay : 268 194 .8 -30; 366 246 .75 16
lemongrass : 262 252 .6 10
# Lemongrass Chicken Noodle Bowls
bg p=spot
bowl c=#e0703a l=cream
noodles c=ricenoodle k=7 w=158 h=74 u=1.15 : 300 210
lettuce : 182 172 .72 -40; 214 152 .72 -14
shreds : 198 214 1.05 -14; 222 238 1.05 14
cucumber : 394 230 1.1; 370 246 1.1; 342 256 1.1
sprouts : 278 246 1 6
slice c=#e0a050 d=#7f3f16 l=#8a4a1c : 270 158 1.1 -26; 306 168 1.1 -22; 342 180 1.1 -18; 378 194 1.1 -14
basil : 300 214 .95 -6
ring c=red : 256 212 1.1; 342 222 1.1
`);
