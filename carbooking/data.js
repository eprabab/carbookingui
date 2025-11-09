export const FLEET_DATA = [
        {
            name: "Compact Sedan",
            model_examples: "Swift Dzire, Etios",
            max_capacity: 4,
            capacity_display: "4+1",
            best_for: "Sightseeing (2-3 Pax)",
            luggage_capacity: "2 Small Bags",
            boot_space: "450 Ltrs",
            fuel_type: "Diesel",
            starting_price_4hr: "₹1,800",
            price_per_km: 12,
            local_city: {
                minimum: "Rs. 2000/-",
                max_hours: 8,
                max_kms: 80,
                additional_per_km: 11
            },
            outstation: {
                minimum: "Rs. 2500/-",
                max_kms: 100,
                additional_per_km: 11
            },
            images: [
                "fleet/compact-sedan/sedan1.jpg",
                "fleet/compact-sedan/sedan2.jpg",
                "fleet/compact-sedan/sedan3.jpg"
            ]
        },
        {
            name: "Comfort SUV/MUV",
            model_examples: "Innova, Ertiga",
            max_capacity: 7,
            capacity_display: "7+1",
            best_for: "Family Tours (4-6 Pax)",
            luggage_capacity: "4 Medium Bags",
            boot_space: "600 Ltrs",
            fuel_type: "Diesel",
            starting_price_4hr: "₹2,400",
            price_per_km: 15,
            local_city: {
                minimum: "Rs. 2400/-",
                max_hours: 8,
                max_kms: 80,
                additional_per_km: 15
            },
            outstation: {
                minimum: "Rs. 3000/-",
                max_kms: 100,
                additional_per_km: 15
            },
            images: [
                "fleet/comfort-suv/suv1.jpg",
                "fleet/comfort-suv/suv2.jpg",
                "fleet/comfort-suv/suv3.jpg",
                "fleet/comfort-suv/suv4.jpg"
            ]
        },
        {
            name: "Premium SUV",
            model_examples: "Fortuner, Endeavour",
            max_capacity: 7,
            capacity_display: "7+1",
            best_for: "Luxury Tours (4-6 Pax)",
            luggage_capacity: "5 Large Bags",
            boot_space: "700 Ltrs",
            fuel_type: "Diesel",
            starting_price_4hr: "₹3,300",
            price_per_km: 20,
            local_city: {
                minimum: "Rs. 3300/-",
                max_hours: 8,
                max_kms: 80,
                additional_per_km: 20
            },
            outstation: {
                minimum: "Rs. 4000/-",
                max_kms: 100,
                additional_per_km: 20
            },
            images: [
                "fleet/premium-suv/premium1.jpg",
                "fleet/premium-suv/premium2.jpg",
                "fleet/premium-suv/premium3.jpg"
            ]
        },
        {
            name: "Tempo Traveller",
            model_examples: "Force Traveller",
            max_capacity: 15,
            capacity_display: "15+1",
            best_for: "Group Excursions (8+ Pax)",
            luggage_capacity: "6+ Large Bags",
            boot_space: "800 Ltrs",
            fuel_type: "Diesel",
            starting_price_4hr: "₹5,200",
            price_per_km: 25,
            local_city: {
                minimum: "Rs. 5200/-",
                max_hours: 8,
                max_kms: 80,
                additional_per_km: 25
            },
            outstation: {
                minimum: "Rs. 6000/-",
                max_kms: 100,
                additional_per_km: 25
            },
            images: [
                "fleet/tempo-traveller/tempo1.jpg",
                "fleet/tempo-traveller/tempo2.jpg",
                "fleet/tempo-traveller/tempo3.jpg"
            ]
        }
    ];
export const PACKAGE_DATA = [
        {
            name: "1 Day Local Tour",
            duration: "8 Hours",
            price_per_person: "₹700",
            description: "Cover all major spots: Lakes, Gardens, Peaks, and Tea Factories. Ideal for quick trips across the Nilgiris.",
            key_inclusions: ["Private Sedan Taxi", "Driver Guide", "8 Hour/80km Limit"],
            is_best_value: false
        },
        {
            name: "2 Day Nilgiri Getaway",
            duration: "2 Days / 1 Night",
            price_per_person: "₹5,700",
            description: "Comprehensive tour covering major destinations across the Nilgiris including Coonoor and Pykara Lake. Includes hotel stay.",
            key_inclusions: ["Comfort SUV", "1 Night Stay", "Breakfast Included", "All Tolls/Taxes"],
            is_best_value: true
        },
        {
            name: "3 Day Discovery Tour1",
            duration: "3 Days / 2 Nights",
            price_per_person: "₹7,600",
            description: "Deep dive into the Nilgiris: Explore major destinations including Coonoor, Pykara, and Avalanche. For nature lovers.",
            key_inclusions: ["Premium SUV", "2 Nights Stay", "All Meals (Veg)", "Flexible Itinerary"],
            is_best_value: false
        }
    ];
export const ATTRACTION_DATA = [
        {
            id: 'doddabetta',
            title: "Doddabetta Peak",
            summary: "The highest viewpoint in the Nilgiris, offering stunning panoramic views of the surrounding hills.",
            description: "Doddabetta, meaning 'Big Mountain', stands at 2,637 meters. It's an essential stop for breathtaking 360-degree views of the plains and the dense shola forests. There is a Telescope House at the summit for a magnified view.",
            highlights: ["Highest Peak in Nilgiris", "Telescope House", "360° Valley Views", "Sunrise/Sunset Point"],
            images: [
                "Dodabetta/Doddabetta-Peak.jpg",
                "Dodabetta/Nilgiri_hills_view_from_Doddabetta_Peak.jpg",
                "Dodabetta/Ooty_-_Tea_plantation,_Doddabetta_Tamil_Nadu,_India.jpg"
            ],
            detailImages: [
                "Dodabetta/Doddabetta-Peak.jpg",
                "Dodabetta/Nilgiri_hills_view_from_Doddabetta_Peak.jpg"
            ],
            ttsScript: "Welcome to Doddabetta Peak. Standing at over 8600 feet, this is the highest point in the Nilgiris. The name means Big Mountain in Badaga. It is an ideal spot to witness the vast convergence of the Eastern and Western Ghats. Remember to visit the Telescope House for a magnificent, zoomed-in view of the surrounding valleys."
        },
        {
            id: 'lake',
            title: "Ooty Lake & Boating",
            summary: "An artificial lake built in 1824, famous for paddle boating and scenic relaxation.",
            description: "Spread over 65 acres, Ooty Lake is one of the most popular attractions in the Nilgiris. Tourists can enjoy pedal boating, row boating, or motor boating surrounded by eucalyptus trees. The adjacent Boat House offers various water sports activities.",
            highlights: ["65-acre Artificial Lake", "Boating (Paddle/Row)", "Horse Riding Nearby", "Eucalyptus Groves"],
            images: [
                "lake/Ooty_Lake_Boating.jpg",
                "lake/p2.jpg",
                "lake/p3.jpg"
            ],
            detailImages: [
                "lake/Ooty_Lake_Boating.jpg",
                "lake/p2.jpg"
            ],
            ttsScript: "Ooty Lake, created by John Sullivan in 1824, is a delightful spot for relaxation. Surrounded by eucalyptus and pine trees, it offers various boating options. It is a perfect contrast to the high-altitude viewpoints, providing a calm, cool environment in the valley."
        },
        {
            id: 'botanical',
            title: "Botanical Gardens",
            summary: "Sprawling, meticulously maintained gardens hosting rare species of trees and colorful flowers.",
            description: "Established in 1848, the 55-acre garden is divided into several sections, including a fern house, a lower garden, and an an Italian garden. Its highlight is a 20-million-year-old fossilized tree trunk.",
            highlights: ["Fossilized Tree Trunk", "Italian Garden", "Diverse Flora", "Fern House"],
            images: [
                "garden/p1.jpg",
                "garden/p2.jpg",
                "garden/p3.jpg"
            ],
            detailImages: [
                "garden/p1.jpg",
                "garden/p2.jpg"
            ],
            ttsScript: "Step into the Government Botanical Gardens, a haven of horticulture established over 170 years ago. Don't miss the famed 20 million year old fossilized tree trunk, or the vibrant yearly flower show. It's an essential visit for lovers of rare and beautiful plant life."
        },
        {
            id: 'rose-garden',
            title: "Rose Garden",
            summary: "Asia's largest rose garden with over 20,000 varieties of roses in vibrant colors.",
            description: "Spread across 10 acres, the Rose Garden is a paradise for flower lovers. Established in 1995, it features thousands of rose varieties including hybrid teas, floribundas, and climbers. The garden is beautifully terraced and offers stunning views of the surrounding hills. Best visited during the annual Rose Festival in May.",
            highlights: ["20,000+ Rose Varieties", "Annual Rose Festival", "Terraced Garden Design", "Panoramic Hill Views"],
            images: [
                "RoseGarden/p1.jpg",
                "RoseGarden/p2.jpeg",
                "RoseGarden/p3.jpg"
            ],
            detailImages: [
                "RoseGarden/p1.jpg",
                "RoseGarden/p2.jpeg"
            ],
            ttsScript: "Welcome to the Rose Garden, Asia's largest rose garden. With over 20,000 varieties of roses, this 10-acre terraced garden is a visual feast. The annual Rose Festival in May is a spectacular event showcasing the best blooms. The garden's elevated location also offers magnificent views of the Nilgiri hills."
        },
        {
            id: 'pykara',
            title: "Pykara Lake & Falls",
            summary: "A pristine river and dam area that offers spectacular scenery and speedboat rides.",
            description: "The Pykara River forms a large lake and then descends into beautiful waterfalls. The lake area is maintained by the Tamil Nadu Tourism Development Corporation and is famous for its untouched natural beauty and the boathouse.",
            highlights: ["Pykara River Dam", "Speed Boat Rides", "Untouched Shola Forest", "Scenic Waterfalls"],
            images: [
                "pykara/p1.jpg",
                "pykara/P2.jpg",
                "pykara/p3.jpg"
            ],
            detailImages: [
                "pykara/p1.jpg",
                "pykara/P2.jpg"
            ],
            ttsScript: "Pykara represents the true natural beauty of the Nilgiris. The river cascades down a series of stunning falls before pooling into a pristine lake. It's perfect for a scenic picnic, a leisurely boat ride, or simply soaking in the tranquility of the Nilgiri hills."
        },
        {
            id: 'tea',
            title: "Tea Museum & Factory",
            summary: "Learn the history of tea in the Nilgiris and sample some of the finest blends.",
            description: "The Nilgiris Tea Factory is a must-visit to see the entire process of tea leaf processing, from drying to blending. The adjacent museum details the evolution of tea in the region. Free tasting is included!",
            highlights: ["Live Tea Processing", "Tea History Museum", "Free Tea Tasting", "Souvenir Shop"],
            images: [
                "teafactory/p1.webp",
                "teafactory/p2.webp",
                "teafactory/p3.jpeg"
            ],
            detailImages: [
                "teafactory/p1.webp",
                "teafactory/p2.webp"
            ],
            ttsScript: "The Nilgiris are renowned for their aromatic tea. At the Tea Factory, you can witness the entire manufacturing process, from leaf to cup. The museum offers a fascinating look into the region's tea heritage, followed by a free tasting session."
        },
        {
            id: 'nilgiri-railway',
            title: "Nilgiri Mountain Railway",
            summary: "A UNESCO World Heritage toy train journey through scenic hills and tea plantations.",
            description: "The Nilgiri Mountain Railway is a 46 km heritage railway connecting Mettupalayam through the Nilgiris district. This charming toy train journey takes you through 208 curves, 16 tunnels, and 250 bridges, offering stunning views of tea plantations, forests, and waterfalls. The journey is a UNESCO World Heritage experience.",
            highlights: ["UNESCO World Heritage", "Scenic Toy Train", "208 Curves & 16 Tunnels", "Tea Plantation Views"],
            images: [
                "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=800&h=600&fit=crop&q=80&auto=format",
                "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop&q=80&auto=format",
                "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop&q=80&auto=format"
            ],
            detailImages: [
                "https://picsum.photos/800/600?random=131", "https://picsum.photos/800/600?random=132",
            ],
            ttsScript: "The Nilgiri Mountain Railway is a UNESCO World Heritage site and one of the most scenic train journeys in India. This charming toy train winds through 208 curves and 16 tunnels, offering breathtaking views of tea plantations, forests, and waterfalls. It's a journey that takes you back in time."
        },
        {
            id: 'needle',
            title: "Needle Rock View Point",
            summary: "A distant, sharp, conical rock offering spectacular sunset views over the valley.",
            description: "Located near Gudalur, this viewpoint is named for its unique conical shape. It provides a stunning, uninterrupted view of the Gudalur area and the mountains, perfect for photography enthusiasts at sunset.",
            highlights: ["Conical Rock Formation", "Gudalur Valley Views", "Excellent Sunset Spot", "Quiet & Serene"],
            images: [
                "NeedleRock/p1.webp",
                "NeedleRock/p2.webp",
                "NeedleRock/p3.jpg"
            ],
            detailImages: [
                "NeedleRock/p1.webp",
                "NeedleRock/p2.webp"
            ],
            ttsScript: "Needle Rock View Point is known for its breathtaking panorama, especially during sunset. Its distinct conical shape gives it its name. This is often a less crowded spot, providing a serene and majestic view of the entire Gudalur valley."
        },
        {
            id: 'dolphins-nose',
            title: "Dolphin's Nose Viewpoint",
            summary: "A spectacular viewpoint in Coonoor offering panoramic views of the valley and tea gardens.",
            description: "Dolphin's Nose is a unique rock formation that resembles a dolphin's nose, located about 10 km from Coonoor. The viewpoint offers breathtaking panoramic views of the Coimbatore plains, tea estates, and the Catherine Falls. It's a popular spot for photography, especially during sunrise and sunset.",
            highlights: ["Panoramic Valley Views", "Tea Estate Views", "Catherine Falls View", "Sunrise/Sunset Spot"],
            images: [
                "Dolphin/p1.jpg",
                "Dolphin/p2.jpg",
                "Dolphin/p3.jpg"
            ],
            detailImages: [
                "Dolphin/p1.jpg",
                "Dolphin/p2.jpg"
            ],
            ttsScript: "Dolphin's Nose is a unique rock formation offering one of the most spectacular viewpoints in the Nilgiris. From here, you can see the Coimbatore plains, endless tea estates, and the distant Catherine Falls. It's particularly stunning during sunrise and sunset, making it a photographer's favorite."
        },
        {
            id: 'avalanche',
            title: "Avalanche Lake",
            summary: "A pristine, emerald-green lake surrounded by dense shola forests and rolling hills.",
            description: "Avalanche Lake is one of the Nilgiris' most beautiful and serene natural attractions. Located in the heart of the district, this emerald-green lake is surrounded by dense shola forests and rolling hills. The area is perfect for nature walks, bird watching, and photography. The lake gets its name from a massive landslide that occurred in the 19th century, creating this natural wonder.",
            highlights: ["Emerald Green Waters", "Dense Shola Forests", "Bird Watching Paradise", "Nature Walks"],
            images: [
                "avalanchelake/p1.jpg",
                "avalanchelake/p2.jpg",
                "avalanchelake/p3.jpg"
            ],
            detailImages: [
                "avalanchelake/p1.jpg",
                "avalanchelake/p2.jpg"
            ],
            ttsScript: "Avalanche Lake is a hidden gem of the Nilgiris, known for its stunning emerald-green waters and pristine surroundings. The lake was formed by a natural landslide in the 1800s, giving it its unique name. Surrounded by dense shola forests, it's a haven for bird watchers and nature enthusiasts seeking tranquility away from the crowds."
        },
        {
            id: 'mudumalai',
            title: "Mudumalai National Park",
            summary: "A wildlife sanctuary home to elephants, tigers, and diverse bird species.",
            description: "Mudumalai National Park is part of the Nilgiri Biosphere Reserve and is one of the first wildlife sanctuaries in South India. It's home to elephants, tigers, leopards, deer, and over 200 species of birds. The park offers jeep safaris and elephant rides for wildlife viewing.",
            highlights: ["Wildlife Safari", "Elephant Spotting", "Bird Watching", "Tiger Reserve"],
            images: [
                "mudhumalai/p1.jpg",
                "mudhumalai/p2.jpg",
                "mudhumalai/p3.jpg"
            ],
            detailImages: [
                "mudhumalai/p1.jpg",
                "mudhumalai/p2.jpg"
            ],
            ttsScript: "Mudumalai National Park is a wildlife enthusiast's paradise. This sanctuary is part of the Nilgiri Biosphere Reserve and offers opportunities to spot elephants, tigers, and numerous bird species. Jeep safaris and elephant rides provide unique ways to explore this pristine wilderness."
        },
        {
            id: 'sims-park',
            title: "Sims Park",
            summary: "A beautifully landscaped park in Coonoor with rare plants and a natural amphitheater.",
            description: "Sims Park is a 12-acre botanical garden in Coonoor, established in 1874. It features a natural amphitheater, rare plant species, and beautifully maintained lawns. The park is known for its annual fruit show and offers peaceful walking paths.",
            highlights: ["Natural Amphitheater", "Rare Plant Species", "Annual Fruit Show", "Peaceful Walks"],
            images: [
                "simspark/p1.jpeg",
                "simspark/p2.jpg",
                "simspark/p3.webp"
            ],
            detailImages: [
                "simspark/p1.jpeg",
                "simspark/p2.jpg"
            ],
            ttsScript: "Sims Park in Coonoor is a 12-acre botanical wonder established in 1874. Its natural amphitheater and collection of rare plants make it a must-visit. The park hosts an annual fruit show and provides serene walking paths perfect for a leisurely stroll."
        },
        {
            id: 'emerald-lake',
            title: "Emerald Lake",
            summary: "A serene, emerald-colored lake surrounded by tea gardens and eucalyptus trees.",
            description: "Emerald Lake is a beautiful, peaceful lake located in the Nilgiris district. The lake gets its name from its emerald-green color, which is especially vibrant during the monsoon season. Surrounded by tea gardens and eucalyptus forests, it's perfect for nature walks and bird watching.",
            highlights: ["Emerald Green Waters", "Tea Garden Views", "Bird Watching", "Nature Walks"],
            images: [
                "emerald/p1.jpg",
                "emerald/p2.avif",
                "emerald/p3.jpg"
            ],
            detailImages: [
                "emerald/p1.jpg",
                "emerald/p2.avif"
            ],
            ttsScript: "Emerald Lake lives up to its name with its stunning emerald-green waters, especially vibrant during the monsoon. Surrounded by tea gardens and eucalyptus forests, this peaceful lake is perfect for nature enthusiasts and bird watchers seeking tranquility."
        },
        {
            id: 'kalhatti-falls',
            title: "Kalhatti Falls",
            summary: "A beautiful waterfall cascading from a height of 122 meters, surrounded by dense forests.",
            description: "Kalhatti Falls, also known as Kalahasti Falls, is a stunning 122-meter high waterfall located in the Nilgiris district. The falls cascade down through dense forests and are accessible via a short trek. The area is rich in biodiversity and offers excellent opportunities for photography and nature walks.",
            highlights: ["122m High Waterfall", "Dense Forest Setting", "Trekking Trail", "Photography Spot"],
            images: [
                "kallatty/p1.jpg",
                "kallatty/p2.jpg",
                "kallatty/p3.avif"
            ],
            detailImages: [
                "kallatty/p1.jpg",
                "kallatty/p2.jpg"
            ],
            ttsScript: "Kalhatti Falls is a magnificent 122-meter waterfall that cascades through dense forests. Accessible via a scenic trek, it offers a perfect blend of adventure and natural beauty. The area is rich in biodiversity, making it ideal for nature lovers and photographers."
        },
        {
            id: 'wax-museum',
            title: "Wax World Museum",
            summary: "A unique museum featuring life-like wax statues of historical and cultural figures.",
            description: "The Wax World Museum in the Nilgiris is a fascinating attraction featuring life-like wax statues of historical figures, celebrities, and cultural icons. It's an entertaining and educational experience for visitors of all ages, offering a chance to see detailed recreations of famous personalities.",
            highlights: ["Life-like Wax Statues", "Historical Figures", "Cultural Icons", "Family Friendly"],
            images: [
                "wax/p1.jpg",
                "wax/p2.jpg",
                "wax/p3.jpg"
            ],
            detailImages: [
                "wax/p1.jpg",
                "wax/p2.jpg"
            ],
            ttsScript: "The Wax World Museum offers a unique experience with life-like wax statues of historical figures, celebrities, and cultural icons. It's an entertaining and educational attraction perfect for families, providing a chance to see detailed recreations of famous personalities."
        }
    ];
export const COMMON_LOCATIONS = [
        'Ooty Bus Stand',
        'Ooty Railway Station',
        'Ooty Lake',
        'Coonoor Bus Stand',
        'Coonoor Railway Station',
        'Botanical Gardens',
        'Doddabetta Peak',
        'Rose Garden',
        'Tea Museum',
        'Pykara Lake',
        'Coonoor',
        'Mysore',
        'Bangalore',
        'Hotel Taj Savoy',
        'Hotel Gem Park',
        'Hotel Lakeview',
        'Hotel Fortune Sullivan',
        'Fernhill Palace',
        'Nilgiri Mountain Railway Station'
    ];
