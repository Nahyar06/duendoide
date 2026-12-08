export const ALL_CARDS = [
    { id: 1, name: "Duende Explorador", rarity: "comun", type: "criatura", icon: "🧝", image: "assets/img/cards/carta_elfo.png", atk: 1100, def: 900, ability: "Explorador ágil del Polo Norte." },
    { id: 2, name: "Bola de Nieve Rodante", rarity: "comun", type: "criatura", icon: "⚪", image: "assets/img/cards/carta_nieve.png", atk: 1000, def: 1200, ability: "Resiste el primer impacto en defensa." },
    { id: 3, name: "Reno Mensajero", rarity: "comun", type: "criatura", icon: "🦌", image: "assets/img/cards/carta_reno.png", atk: 1300, def: 800, ability: "Ataque veloz entre ventiscas." },
    { id: 4, name: "Muñeco de Jengibre", rarity: "comun", type: "criatura", icon: "🍪", image: "assets/img/cards/carta_jengibre.png", atk: 900, def: 1300, ability: "Endulza la defensa del equipo." },
    { id: 5, name: "Pingüino Vigía", rarity: "comun", type: "criatura", icon: "🐧", image: "assets/img/cards/carta_pinguino.png", atk: 1200, def: 1000, ability: "Vigila las fronteras de hielo." },
    { id: 6, name: "Bastón de Caramelo", rarity: "comun", type: "magica", icon: "🍬", image: "assets/img/cards/carta_baston.png", atk: 0, def: 0, ability: "Aumenta +300 ATK a tus criaturas." },
    { id: 7, name: "Chocolate Caliente", rarity: "comun", type: "magica", icon: "☕", image: "assets/img/cards/carta_chocolate.png", atk: 0, def: 0, ability: "Recupera +600 LP para Yadhi." },
    { id: 8, name: "Campana de Trineo", rarity: "comun", type: "magica", icon: "🔔", image: "assets/img/cards/carta_campana.png", atk: 0, def: 0, ability: "Inflige 400 de daño directo al rival." },
    { id: 9, name: "Muro de Nieve", rarity: "comun", type: "trampa", icon: "🧱", image: "assets/img/cards/carta_muro_nieve.png", atk: 0, def: 0, ability: "Reduce en 400 el ataque enemigo." },
    { id: 10, name: "Farol Navideño", rarity: "comun", type: "criatura", icon: "🏮", image: "assets/img/cards/carta_luces.png", atk: 1150, def: 1150, ability: "Ilumina las sombras del bosque." },
    { id: 11, name: "Búho de las Nieves", rarity: "especial", type: "criatura", icon: "🦉", atk: 1500, def: 1200, ability: "Detecta trampas ocultas." },
    { id: 12, name: "Zorro Ártico", rarity: "especial", type: "criatura", icon: "🦊", atk: 1600, def: 1100, ability: "Gana +200 ATK al atacar." },
    { id: 13, name: "Panzón Estratega", rarity: "especial", type: "criatura", icon: "😎", image: "assets/img/cards/carta_bufanda.png", atk: 1550, def: 1600, ability: "Inspira al equipo (+200 ATK aliados)." },
    { id: 14, name: "Taller de Pinceles", rarity: "especial", type: "magica", icon: "🎨", atk: 0, def: 0, ability: "Recupera +800 LP y sube +200 ATK." },
    { id: 15, name: "Escudo de Escarcha", rarity: "especial", type: "trampa", icon: "❄️", image: "assets/img/cards/carta_escudo_escarcha.png", atk: 0, def: 0, ability: "Bloquea 600 puntos de daño enemigo." },
    { id: 16, name: "Lobo Polar", rarity: "especial", type: "criatura", icon: "🐺", atk: 1750, def: 1300, ability: "Feroz defensor del Ártico." },
    { id: 17, name: "Trineo Turbo", rarity: "especial", type: "magica", icon: "🛷", image: "assets/img/cards/carta_jinete.png", atk: 0, def: 0, ability: "Inflige 700 de daño directo." },
    { id: 18, name: "Oso Polar Guardián", rarity: "rara", type: "criatura", icon: "🐻‍❄️", atk: 2000, def: 1800, ability: "Gran fuerza física en el hielo." },
    { id: 19, name: "Avatar Viajero", rarity: "rara", type: "criatura", icon: "🧱", atk: 1950, def: 1650, ability: "Cruza portales y golpea directo (+300 daño)." },
    { id: 20, name: "Lienzo Viviente", rarity: "rara", type: "magica", icon: "🖼️", atk: 0, def: 0, ability: "Duplica el bono de ataque este turno." },
    { id: 21, name: "Aurora Boreal", rarity: "rara", type: "magica", icon: "🌌", atk: 0, def: 0, ability: "Todas tus criaturas ganan +500 ATK." },
    { id: 22, name: "Ventisca Cegadora", rarity: "rara", type: "trampa", icon: "🌨️", image: "assets/img/cards/carta_ventisca.png", atk: 0, def: 0, ability: "Reduce en 700 el ATK del monstruo rival." },
    { id: 23, name: "Caballero de Hielo", rarity: "rara", type: "criatura", icon: "🛡️", image: "assets/img/cards/carta_caballero.png", atk: 1900, def: 2100, ability: "Armadura congelada impenetrable." },
    { id: 24, name: "Hámster Gigante Navideño", rarity: "epica", type: "criatura", icon: "🐹", atk: 2450, def: 2100, ability: "Al entrar, inflige 500 de daño extra al rival." },
    { id: 25, name: "Yadhi: Guardiana Estelar", rarity: "epica", type: "criatura", icon: "👓", atk: 2350, def: 2200, ability: "Recupera +500 LP cada vez que ataca." },
    { id: 26, name: "Estrella de Belén", rarity: "epica", type: "magica", icon: "🌟", image: "assets/img/cards/carta_estrella.png", atk: 0, def: 0, ability: "Recupera +1200 LP y sube +400 ATK." },
    { id: 27, name: "Fénix Invernal", rarity: "epica", type: "criatura", icon: "🦅", atk: 2500, def: 1900, ability: "Arde con fuego azul en la nieve." },
    { id: 28, name: "Foquita Blanca: Espíritu Puro", rarity: "legendaria", type: "criatura", icon: "🦭", atk: 2900, def: 2600, ability: "Luz navideña: +600 ATK contra fuerzas de Krampus." },
    { id: 29, name: "Expreso Polar Dorado", rarity: "legendaria", type: "magica", icon: "🚂", atk: 0, def: 0, ability: "Inflige 1200 de daño directo y cura +800 LP." },
    { id: 30, name: "Corazón de la Navidad", rarity: "legendaria", type: "criatura", icon: "👑", atk: 3100, def: 2800, ability: "Poder supremo que disipa la oscuridad." }
];

export const INITIAL_DECK_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 13, 15, 17, 22, 23];

export function rollPackCards() {
    const pulled = [];
    for (let i = 0; i < 3; i++) {
        const roll = Math.random() * 100;
        let rarity = 'comun';
        if (roll < 3) rarity = 'legendaria';
        else if (roll < 10) rarity = 'epica';
        else if (roll < 25) rarity = 'rara';
        else if (roll < 50) rarity = 'especial';

        const pool = ALL_CARDS.filter(c => c.rarity === rarity);
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        pulled.push(chosen);
    }
    return pulled;
}