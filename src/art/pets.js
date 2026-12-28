// Buddies added after the first 18 each live in one file in art/pets/, listed in build.js.
// Always add new files to the END of that list: the order gives each buddy its saved number.
const addedPets={}
function addPet(pet){
 const body=parts[0].length
 parts[0].push(pet.name)
 natural[body]=pet.color
 species[body-firstNew]=[pet.name,pet.color,pet.family,pet.move]
 features[pet.name]=pet.face
 Object.assign(mouths,pet.mouths)
 asciiHeads[body]=pet.ascii.head
 asciiFaces[pet.name]=withNewFaces(pet.ascii.faces)
 evolutionArt[pet.name]=pet.evolutions
 evolutionText[pet.name]=pet.ascii.evolutions
 addedPets[pet.name]=pet
}
