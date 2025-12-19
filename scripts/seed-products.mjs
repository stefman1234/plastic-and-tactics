import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Get categories
async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*');

  if (error) {
    console.error('Error fetching categories:', error);
    return {};
  }

  return data.reduce((acc, cat) => {
    acc[cat.slug] = cat.id;
    return acc;
  }, {});
}

const products = [
  // Warhammer 40k Products
  {
    name: 'Space Marines Primaris Intercessors',
    description: 'A squad of 10 Primaris Space Marine Intercessors, the backbone of any Space Marine force. These multi-part plastic miniatures can be assembled in various poses with bolt rifles, auxiliary grenade launchers, and other options.',
    price: 42.50,
    stock_quantity: 15,
    sku: 'WH40K-SM-INT-001',
    category_slug: 'warhammer-40k',
    images: ['https://images.unsplash.com/photo-1563203369-26f2e4a5ccf7?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Space Marines',
      'Unit Type': 'Troops',
      'Models': '10',
      'Plastic': 'Yes'
    }
  },
  {
    name: 'Necron Warriors',
    description: 'Ancient robotic warriors of the Necron dynasties. This kit builds 20 Necron Warriors, the core troops choice for any Necron army. Armed with either Gauss Flayers or Gauss Reapers.',
    price: 38.00,
    stock_quantity: 12,
    sku: 'WH40K-NEC-WAR-001',
    category_slug: 'warhammer-40k',
    images: ['https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Necrons',
      'Unit Type': 'Troops',
      'Models': '20',
      'Plastic': 'Yes'
    }
  },
  {
    name: 'Adeptus Mechanicus Skitarii Rangers',
    description: 'The Rangers of the Skitarii are relentless hunters, tracking their prey across the galaxy. This kit builds 10 Skitarii Rangers or Vanguard with a variety of weapon options.',
    price: 35.00,
    stock_quantity: 8,
    sku: 'WH40K-ADM-SKI-001',
    category_slug: 'warhammer-40k',
    images: ['https://images.unsplash.com/photo-1611329857570-f02f340e7378?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Adeptus Mechanicus',
      'Unit Type': 'Troops',
      'Models': '10',
      'Plastic': 'Yes'
    }
  },
  {
    name: 'Tyranid Termagants',
    description: 'Scuttling horde creatures of the Tyranid swarm. Build 12 Termagants with Fleshborers or Devourers. Perfect for overwhelming enemy positions.',
    price: 32.50,
    stock_quantity: 20,
    sku: 'WH40K-TYR-TER-001',
    category_slug: 'warhammer-40k',
    images: ['https://images.unsplash.com/photo-1608889476561-6242cfdbf622?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Tyranids',
      'Unit Type': 'Troops',
      'Models': '12',
      'Plastic': 'Yes'
    }
  },
  {
    name: 'Imperial Knight Questoris',
    description: 'Towering war machines piloted by noble houses. This massive kit builds one Imperial Knight with multiple weapon options including thermal cannon, battle cannon, and reaper chainsword.',
    price: 125.00,
    stock_quantity: 3,
    sku: 'WH40K-IK-QUE-001',
    category_slug: 'warhammer-40k',
    images: ['https://images.unsplash.com/photo-1589254065878-42c9da997008?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Imperial Knights',
      'Unit Type': 'Lord of War',
      'Models': '1',
      'Plastic': 'Yes',
      'Height': '6 inches'
    }
  },

  // Age of Sigmar Products
  {
    name: 'Stormcast Eternals Liberators',
    description: 'The mighty warriors of Sigmar, clad in gleaming sigmarite armor. Build 10 Liberators with warhammers, warblades, or grandhammers.',
    price: 45.00,
    stock_quantity: 10,
    sku: 'AOS-SCE-LIB-001',
    category_slug: 'age-of-sigmar',
    images: ['https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Stormcast Eternals',
      'Unit Type': 'Battleline',
      'Models': '10',
      'Plastic': 'Yes'
    }
  },
  {
    name: 'Nighthaunt Chainrasps',
    description: 'Tormented spirits bound in ethereal chains. This kit builds 20 Chainrasp Horde miniatures, perfect for overwhelming enemies with spectral fury.',
    price: 36.00,
    stock_quantity: 14,
    sku: 'AOS-NH-CHA-001',
    category_slug: 'age-of-sigmar',
    images: ['https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Nighthaunt',
      'Unit Type': 'Battleline',
      'Models': '20',
      'Plastic': 'Yes'
    }
  },
  {
    name: 'Orruk Warclans Ardboys',
    description: 'Brutal orruk warriors armed to the teeth. Build 10 Ardboys with choppas, shields, and big choppas for close combat carnage.',
    price: 38.50,
    stock_quantity: 9,
    sku: 'AOS-OW-ARD-001',
    category_slug: 'age-of-sigmar',
    images: ['https://images.unsplash.com/photo-1587588354456-ae376af71a25?w=800&h=800&fit=crop'],
    specifications: {
      'Army': 'Orruk Warclans',
      'Unit Type': 'Battleline',
      'Models': '10',
      'Plastic': 'Yes'
    }
  },

  // Paints & Tools
  {
    name: 'Citadel Paint Set - Essentials',
    description: 'Everything you need to start painting your miniatures. Includes 10 essential Citadel paints, a brush, and paint guide.',
    price: 28.00,
    stock_quantity: 25,
    sku: 'PAINT-SET-ESS-001',
    category_slug: 'paints-tools',
    images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&h=800&fit=crop'],
    specifications: {
      'Contains': '10 paints',
      'Brush Included': 'Yes',
      'Paint Type': 'Acrylic'
    }
  },
  {
    name: 'Citadel Base Paint - Macragge Blue',
    description: 'High-quality acrylic base paint designed specifically for miniatures. Provides excellent coverage and smooth finish.',
    price: 3.50,
    stock_quantity: 50,
    sku: 'PAINT-BASE-MAC-001',
    category_slug: 'paints-tools',
    images: ['https://images.unsplash.com/photo-1572364659809-0d4e92c083e2?w=800&h=800&fit=crop'],
    specifications: {
      'Volume': '12ml',
      'Type': 'Base Paint',
      'Color': 'Blue'
    }
  },
  {
    name: 'Citadel Shade - Nuln Oil',
    description: 'The most popular shade paint. Perfect for adding depth and shadow to your miniatures. Essential for any painter.',
    price: 4.50,
    stock_quantity: 45,
    sku: 'PAINT-SHADE-NUL-001',
    category_slug: 'paints-tools',
    images: ['https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&h=800&fit=crop'],
    specifications: {
      'Volume': '24ml',
      'Type': 'Shade',
      'Color': 'Black'
    }
  },
  {
    name: 'Citadel Artificer Layer Brush',
    description: 'Premium synthetic brush perfect for detailed layering work. Maintains its tip and provides excellent control.',
    price: 7.50,
    stock_quantity: 30,
    sku: 'TOOL-BRU-ART-001',
    category_slug: 'paints-tools',
    images: ['https://images.unsplash.com/photo-1596516109370-29001ec8ec36?w=800&h=800&fit=crop'],
    specifications: {
      'Type': 'Synthetic',
      'Size': 'Medium',
      'Use': 'Layering'
    }
  },
  {
    name: 'Citadel Plastic Glue',
    description: 'Specially formulated glue for assembling plastic miniatures. Quick-drying and provides strong bonds.',
    price: 4.00,
    stock_quantity: 40,
    sku: 'TOOL-GLU-PLA-001',
    category_slug: 'paints-tools',
    images: ['https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=800&h=800&fit=crop'],
    specifications: {
      'Volume': '20g',
      'Type': 'Poly Cement',
      'Drying Time': '10-30 seconds'
    }
  },

  // Books & Codexes
  {
    name: 'Codex: Space Marines (10th Edition)',
    description: 'The essential guide to collecting and playing Space Marines. Includes army rules, datasheets, lore, and showcase galleries.',
    price: 35.00,
    stock_quantity: 18,
    sku: 'BOOK-40K-CSM-001',
    category_slug: 'books-codexes',
    images: ['https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&h=800&fit=crop'],
    specifications: {
      'Edition': '10th',
      'Pages': '120',
      'Format': 'Hardcover'
    }
  },
  {
    name: 'Warhammer 40,000 Core Rulebook',
    description: 'The complete rules for Warhammer 40,000. Includes core rules, advanced rules, narrative play, and extensive background lore.',
    price: 45.00,
    stock_quantity: 12,
    sku: 'BOOK-40K-CORE-001',
    category_slug: 'books-codexes',
    images: ['https://images.unsplash.com/photo-1532012197267-da84d127e765?w=800&h=800&fit=crop'],
    specifications: {
      'Edition': '10th',
      'Pages': '280',
      'Format': 'Hardcover'
    }
  },
  {
    name: 'Battletome: Stormcast Eternals',
    description: 'Complete guide to the Stormcast Eternals for Age of Sigmar. Includes warscrolls, battalions, and Path to Glory rules.',
    price: 32.50,
    stock_quantity: 15,
    sku: 'BOOK-AOS-SCE-001',
    category_slug: 'books-codexes',
    images: ['https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=800&h=800&fit=crop'],
    specifications: {
      'Pages': '104',
      'Format': 'Hardcover',
      'Game': 'Age of Sigmar'
    }
  },

  // Gaming Accessories
  {
    name: 'Warhammer 40,000 Dice Set',
    description: 'Set of 20 high-quality dice themed for Warhammer 40,000. Features the Aquila symbol on the 6 face.',
    price: 18.00,
    stock_quantity: 35,
    sku: 'ACC-DICE-40K-001',
    category_slug: 'gaming-accessories',
    images: ['https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=800&h=800&fit=crop'],
    specifications: {
      'Quantity': '20',
      'Size': '16mm',
      'Color': 'Black/Red'
    }
  },
  {
    name: 'Citadel Measuring Tape',
    description: 'Retractable measuring tape marked in inches. Essential for measuring movement and weapon ranges.',
    price: 12.00,
    stock_quantity: 28,
    sku: 'ACC-MEAS-TAP-001',
    category_slug: 'gaming-accessories',
    images: ['https://images.unsplash.com/photo-1585399266787-66f43c3ecc1e?w=800&h=800&fit=crop'],
    specifications: {
      'Length': '10 feet',
      'Units': 'Inches',
      'Retractable': 'Yes'
    }
  },
  {
    name: 'Battle Mat - Urban Ruins 6x4',
    description: 'High-quality neoprene gaming mat featuring detailed urban ruins terrain. Non-slip backing and easy to roll up.',
    price: 65.00,
    stock_quantity: 8,
    sku: 'ACC-MAT-URB-001',
    category_slug: 'gaming-accessories',
    images: ['https://images.unsplash.com/photo-1611996575749-79a3a250f948?w=800&h=800&fit=crop'],
    specifications: {
      'Size': '6ft x 4ft',
      'Material': 'Neoprene',
      'Theme': 'Urban Ruins'
    }
  },

  // Terrain
  {
    name: 'Sector Mechanicus Ferratonic Furnace',
    description: 'Impressive industrial terrain piece perfect for 40k battlefields. Modular design allows multiple configurations.',
    price: 52.00,
    stock_quantity: 6,
    sku: 'TER-40K-FER-001',
    category_slug: 'terrain',
    images: ['https://images.unsplash.com/photo-1580712958059-b9e3b8f66279?w=800&h=800&fit=crop'],
    specifications: {
      'Type': 'Industrial',
      'Material': 'Plastic',
      'Height': '8 inches'
    }
  },
  {
    name: 'Azyrite Ruins',
    description: 'Crumbling ruins perfect for Age of Sigmar battles. Provides excellent cover and line of sight blocking terrain.',
    price: 38.00,
    stock_quantity: 10,
    sku: 'TER-AOS-AZY-001',
    category_slug: 'terrain',
    images: ['https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=800&fit=crop'],
    specifications: {
      'Type': 'Ruins',
      'Material': 'Plastic',
      'Pieces': 'Multiple'
    }
  }
];

async function seedProducts() {
  console.log('Fetching categories...');
  const categories = await getCategories();

  console.log('Categories found:', Object.keys(categories));
  console.log('\nSeeding products...\n');

  for (const productData of products) {
    const categoryId = categories[productData.category_slug];

    if (!categoryId) {
      console.log(`❌ Category not found for ${productData.category_slug}, skipping ${productData.name}`);
      continue;
    }

    const { category_slug, ...product } = productData;
    product.category_id = categoryId;
    product.is_active = true;

    console.log(`Creating: ${product.name}`);

    const { data, error } = await supabase
      .from('products')
      .insert(product)
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        console.log(`  ⚠ Product "${product.name}" already exists (duplicate SKU)`);
      } else {
        console.error(`  ❌ Error creating "${product.name}":`, error.message);
      }
    } else {
      console.log(`  ✅ Created: ${data.name} - £${data.price}`);
    }
  }

  console.log('\n✨ Product seeding completed!');
}

seedProducts().catch(console.error);
