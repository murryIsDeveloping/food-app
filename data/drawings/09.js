window.RAW_DRAWINGS = window.RAW_DRAWINGS || [];
window.RAW_DRAWINGS.push(String.raw`
# Lamb Saag
bg p=stripe
naan : 432 118 .95 24
bowl c=#c9803a l=#e8b56a
fill c=saag
beef : 244 186 1.1 10; 344 174 1.1 -18; 298 230 1.15 0; 396 224 1 24
swirl : 300 200 1.15 -6
chilli c=green : 226 238 .7 10
dots c=#8fb35a n=24 w=6 l=8
# Goan Fish Curry
bg p=wave
wok c=#a8623a
fill c=#e2622b t=oil
salmon c=fish : 232 176 .78 -12; 364 168 .78 12; 300 218 .85 -4; 398 224 .7 20
tomatowedge : 300 164 1 6; 214 224 1 -20; 352 250 1 10
chilli c=green : 334 196 .95 -16; 256 246 .95 14
onion : 262 202 .95 -10; 398 194 .95 20
sprig : 296 196 .95; 380 176 .7 20
swirl c=coconut : 330 236 .8 -6
# Creamy Cashew Lamb Korma
bg p=check
bowl c=purple l=ivory
fill c=korma
beef c=#b06c42 : 236 176 1.15 8; 352 170 1.15 -18; 294 228 1.2 4; 398 224 1.05 24
swirl : 300 194 1.2 -6
peanut c=#fbe3ac : 292 164 1.4 20; 222 220 1.4 -20; 346 214 1.4 40; 258 210 1.3; 350 252 1.4 -10; 392 186 1.3; 316 262 1.3 30
cinnamon : 228 250 .8 24
sprig : 318 178 .95; 410 252 .6
dots c=#c8562a n=16 w=5 l=1
# Coconut Red Lentil Curry
bg p=round
wide c=teal l=white
fill c=#eb9a34
dots c=#f9cf7c n=70 w=8 l=1
dots c=#cf5a1c n=30 w=6 l=1
rice w=80 h=44 u=1.5 : 250 190 1 -3
dollop : 366 200 1.6 4
dots c=#d9641f in=364,196,24,10 n=8 w=5 l=1
sprig : 392 226 1 16; 238 158 .9 -10; 300 250 1 -20
# South Indian Eggplant Curry
bg p=spot
def aub
path c=#6b3a8a d="M-56,-12L-40,10L54,-4L56,14L-34,32L-56,8Z"
path c=#f2cf86 d="M-56,-12C-30,-22 10,-28 40,-26L56,-4L-40,12Z"
path c=#d99a45 ink=no d="M-34,0L30,-14L48,-4L-38,8Z"
line c=#9a5a24 w=5 d="M-26,-8l14,-2M4,-12l12,-2M-10,0l12,-2M24,-12l8,-1"
line c=white w=4 o=.5 d="M-46,6L-34,22"
end
pot c=terracotta l=#e6b080
fill c=#c06a2a t=oil
aub : 238 166 1 -8; 350 160 1 12; 222 218 1 14; 388 212 1 -10; 300 206 1.12 4
dollop : 318 250 1.15
bay c=darkgreen : 296 162 .9 -24; 252 246 .85 18; 368 188 .8 34
sprig : 336 238 .8 12
# Paneer, Mango and Chickpea Salad
bg p=plain
naan : 442 128 1.05 30
wide c=#8c3f7a l=#fdf0d2
cucumber : 192 206 1.2 -10; 236 158 1.2 8; 404 180 1.2 10; 372 262 1.2; 222 252 1.15; 318 148 1.1
capsicum : 264 170 1 -16; 402 238 1 20; 296 274 1 0
pulse : 208 180 1.15; 262 268 1.15; 338 270 1.15; 416 210 1.15; 278 150 1.15; 366 156 1.15; 196 232 1.15
cube c=#ffb327 d=#ee8f14 : 292 176 1.35; 224 218 1.3 8; 366 226 1.35 -8; 276 250 1.25 6
cube t=fried c=#fff3d2 d=#e9bd6c : 250 200 1.4 -8; 348 184 1.4 10; 318 236 1.45 4
onion : 292 210 1 20; 398 206 1 -14
peanut c=#f6dca6 : 344 258 1.3 20; 246 234 1.3 -20
sprig : 310 166 .85; 240 256 .75 -20; 384 246 .8 20
# Lamb Kofta Curry
bg p=stripe
skillet
fill c=#e78f4e
meatball c=#96522f : 228 200 1.15; 300 184 1.15 30; 372 200 1.15 60; 260 246 1.2 80; 336 244 1.2 20; 404 246 1.1 50; 304 290 1.15 100
swirl c=cream : 262 220 1.1 -8; 360 272 1 10
basil : 324 214 .9 -8; 224 262 .7 -24
dots c=herb n=18 w=6 l=6
# Aloo Gobi Masala
bg p=wood
pot c=yellow l=cream
fill c=#d8702c t=oil
broc c=#fff0cc b=ivory : 230 172 1.05 -10; 346 160 1.1 8; 296 224 1.15 -4; 408 206 .95 16
potato c=#f3c04f : 288 160 1.1 6; 212 224 1.1 -10; 362 224 1.15 10; 256 200 1 20
sprig : 320 188 .95 10; 244 240 .8 -20; 390 176 .7 20
dots c=#8a3212 n=22 w=5 l=1
# Tandoori Salmon Rice Bowls
bg p=spot
bowl c=navy l=white
rice w=160 h=70 u=1.3 : 300 212
def scube
cube c=#f7935c d=#dc6a34 : 0 0 1.55
line c=#ffd0a8 w=5 d="M-26,-14L-6,-26M-4,-4L18,-14"
line c=#9a3d18 w=6 d="M-28,-6l6,16M10,6l14,-8M-14,2l8,6"
end
scube : 326 162 1 -6; 398 184 1 8; 342 222 1.05 4
dollop : 232 188 1.6 -4
shreds c=#8cc152 : 230 180 .8 -6
cucumber : 194 222 1.1 -8; 222 240 1.15 6; 254 254 1.1 14
onion : 304 250 1.05 -10; 278 152 1.05 12; 396 236 1 10
basil : 290 224 .8 -10; 366 192 .75 14
# Chicken Tikka Salad with Warm Naan
bg p=check
def naanq
path c=#f3cf8c d="M-52,34C-56,-10-20,-46 34,-44C44,-20 48,10 42,36C10,42-24,42-52,34Z"
line c=#a8602a w=8 d="M-20,0l12,-4M8,-20l10,3M6,16l14,-3"
end
platter l=purple
lettuce : 234 200 1.05 -60; 268 168 1.05 -14; 344 166 1.05 18; 392 204 1.05 58; 244 270 1 -96; 372 272 1 94
lettuce c=#b4d979 : 306 234 1 24
naanq : 150 214 1 -8; 446 206 -1 8; 168 260 .95 -20
cucumber : 236 238 1.15 -10; 394 240 1.15 10; 304 154 1.15; 330 298 1.1
tomatowedge : 262 290 1.05 -10; 388 276 1.05 8; 222 206 1 -20; 398 182 1 20
strip c=#dd5a26 : 262 190 1.25 -14; 342 188 1.25 16; 276 226 1.3 6; 350 236 1.3 -10; 306 264 1.25 4
swirl c=#ffe39a : 306 212 1.2 -10; 330 256 .9 4
basil : 306 178 .85 10; 246 258 .7 -14
# Vegetable Samosa Pie
bg p=round
plate l=navy
pie f=turmeric : 290 280 .9
potato c=#f8d567 : 258 288 .9 6; 320 292 .9 -10; 288 318 1 0; 250 326 .8 10; 330 330 .8
pea : 288 274 1.15; 306 306 1.15; 262 312 1.15; 340 312 1.15; 236 338 1.15; 306 338 1.15; 334 274 1.1
carrot : 286 294 .6; 314 326 .65; 270 336 .6
dip c=white b=teal : 454 316 .95
# Sri Lankan Black Pepper Beef Curry
bg p=wave
plate c=#2f7f86 l=#9fd3cf
rice w=94 h=58 : 220 202 1 -4
pool c=#4f2714 w=122 h=68 : 354 246
beef c=#8d4a2b : 296 218 1.1 10; 370 200 1.15 -16; 340 264 1.2 4; 424 238 1.1 26
bean : 178 264 1.1 -14; 206 278 1.1 6; 186 290 1.1 -8; 236 298 1.1 12; 222 312 1.1 -4
cinnamon : 392 280 .9 -18
bay c=green : 322 186 .85 -24; 404 214 .8 30; 296 268 .8 24
chilli : 368 234 .75 -10
dots c=#1f100a in=360,246,90,46 n=24 w=5 l=1
# Chicken Madras
bg p=plain
bowl c=steel l=#d5dadd
fill c=#c9361a t=oil
chunk c=#e99a4a : 226 180 1.2 -10; 320 162 1.2 8; 396 200 1.15 18; 270 238 1.25 6; 352 236 1.2 -8
chilli : 292 200 1.05 -18
wedge c=#ffcf33 : 416 246 1.05 -16
sprig : 330 196 1 10; 226 222 .85 -20; 362 172 .7 20
# Kerala Tamarind Coconut Prawns
bg p=round
leafmat : 300 236 1.12
bowl c=#b9552d l=#e6a070
fill c=#e9ad45 t=oil
prawn : 226 184 1.1 -20; 306 164 1.15 6; 384 186 1.1 30; 266 236 1.15 -8; 352 236 1.15 20
bay c=darkgreen : 342 192 .8 -24; 240 214 .75 30; 310 262 .75 -8
tomatowedge : 306 214 .95 -8; 412 226 .85 24
shave c=white : 266 200 .85 -10; 336 208 .85 20; 402 166 .8 10
chilli : 266 158 .75 12
# Quick Coconut Chicken and Chickpea Curry
bg p=stripe
plate l=red
rice w=94 h=58 : 224 194 1 -4
pool c=#f0b83c w=132 h=72 : 344 258
chunk c=#f6cf86 : 302 220 1 -8; 384 212 1.05 12; 270 270 1 8; 346 284 1.05 -6; 430 260 1 20
pulse c=#d99b45 : 342 226 1.2; 316 252 1.2; 376 252 1.2; 400 238 1.2; 308 296 1.2; 392 296 1.2; 260 236 1.2; 420 292 1.2; 342 250 1.2
dollop : 214 292 1.15
sprig : 354 250 1 10; 226 152 .8 -8; 282 294 .7
`);
