import fs from 'fs';
import path from 'path';

const PRODUCTS_DIR = path.join(process.cwd(), 'public', 'products');
const BANNERS_DIR = path.join(process.cwd(), 'public', 'banner');
const OUTPUT_FILE = path.join(process.cwd(), 'db.json');

// Mapeamento de categorias e traduções
const categoryMeta = {
  'TV': { name: 'Smart TVs', icon: 'Tv', minPrice: 1500, maxPrice: 8000 },
  'airpodes': { name: 'Fones Wireless', icon: 'Headphones', minPrice: 150, maxPrice: 1200 },
  'camera': { name: 'Câmeras', icon: 'Camera', minPrice: 1200, maxPrice: 15000 },
  'earphones': { name: 'Fones com Fio', icon: 'AudioLines', minPrice: 30, maxPrice: 250 },
  'mobile': { name: 'Smartphones', icon: 'Smartphone', minPrice: 800, maxPrice: 7500 },
  'mouse': { name: 'Mouses e Acessórios', icon: 'MousePointer', minPrice: 50, maxPrice: 450 },
  'printers': { name: 'Impressoras', icon: 'Printer', minPrice: 400, maxPrice: 2500 },
  'processor': { name: 'Hardware e CPUs', icon: 'Cpu', minPrice: 500, maxPrice: 4000 },
  'refrigerator': { name: 'Geladeiras', icon: 'Refrigerator', minPrice: 2000, maxPrice: 9000 },
  'speakers': { name: 'Caixas de Som', icon: 'Volume2', minPrice: 100, maxPrice: 3000 },
  'trimmers': { name: 'Aparadores e Beleza', icon: 'Scissors', minPrice: 80, maxPrice: 400 },
  'watches': { name: 'Smartwatches', icon: 'Watch', minPrice: 200, maxPrice: 3500 }
};

// Gerador de marcas e especificações aproximadas com base no nome
function getBrandAndSpecs(productName, category) {
  let brand = 'Genérico';
  const nameUpper = productName.toUpperCase();

  if (nameUpper.includes('BOAT')) brand = 'boAt';
  else if (nameUpper.includes('SAMSUNG')) brand = 'Samsung';
  else if (nameUpper.includes('LG')) brand = 'LG';
  else if (nameUpper.includes('MOTOROLA')) brand = 'Motorola';
  else if (nameUpper.includes('MI') || nameUpper.includes('XIAOMI') || nameUpper.includes('REALME')) brand = 'Xiaomi';
  else if (nameUpper.includes('ONEPLUS')) brand = 'OnePlus';
  else if (nameUpper.includes('PANASONIC')) brand = 'Panasonic';
  else if (nameUpper.includes('SANSUI')) brand = 'Sansui';
  else if (nameUpper.includes('ACER')) brand = 'Acer';
  else if (nameUpper.includes('IFFALCON') || nameUpper.includes('TCL')) brand = 'TCL';
  else if (nameUpper.includes('SONY')) brand = 'Sony';
  else if (nameUpper.includes('HP')) brand = 'HP';
  else if (nameUpper.includes('EPSON')) brand = 'Epson';
  else if (nameUpper.includes('INTEL')) brand = 'Intel';
  else if (nameUpper.includes('AMD') || nameUpper.includes('RYZEN')) brand = 'AMD';
  else if (nameUpper.includes('PHILIPS')) brand = 'Philips';
  else if (nameUpper.includes('APPLE')) brand = 'Apple';
  else if (nameUpper.includes('LOGITECH')) brand = 'Logitech';
  else if (nameUpper.includes('JBL')) brand = 'JBL';

  const specs = { 'Marca': brand };

  switch (category) {
    case 'TV':
      specs['Resolução'] = nameUpper.includes('4K') || nameUpper.includes('UHD') ? '4K Ultra HD (3840x2160)' : nameUpper.includes('8K') ? '8K Ultra HD' : 'Full HD (1920x1080)';
      specs['Tecnologia da Tela'] = nameUpper.includes('OLED') ? 'OLED' : nameUpper.includes('QLED') ? 'QLED' : 'LED Smart';
      specs['Sistema Operacional'] = nameUpper.includes('TIZEN') ? 'Tizen OS' : nameUpper.includes('WEBOS') ? 'webOS' : 'Android TV';
      specs['Conectividade'] = 'Wi-Fi, Bluetooth, 3x HDMI, 2x USB';
      break;
    case 'airpodes':
    case 'earphones':
      specs['Tipo'] = category === 'airpodes' ? 'In-Ear Wireless' : 'In-Ear Wired';
      specs['Conectividade'] = category === 'airpodes' ? 'Bluetooth 5.2' : 'Jack 3.5mm';
      specs['Cancelamento de Ruído'] = category === 'airpodes' ? 'Sim (ANC Ativo)' : 'Isolamento Passivo';
      specs['Autonomia da Bateria'] = category === 'airpodes' ? 'Até 24 horas (com estojo)' : 'N/A';
      specs['Resistência à Água'] = 'IPX4 (Resistente a suor)';
      break;
    case 'camera':
      specs['Tipo'] = 'DSLR / Mirrorless';
      specs['Resolução do Sensor'] = '24.2 Megapixels';
      specs['Gravação de Vídeo'] = '4K a 30fps / 1080p a 60fps';
      specs['Lente Inclusa'] = '18-55mm f/3.5-5.6';
      specs['Conectividade'] = 'Wi-Fi, NFC, Bluetooth';
      break;
    case 'mobile':
      specs['Rede'] = '5G / 4G LTE';
      specs['Armazenamento'] = nameUpper.includes('128GB') ? '128 GB' : nameUpper.includes('256GB') ? '256 GB' : '128 GB / 256 GB';
      specs['Memória RAM'] = '8 GB LPDDR5';
      specs['Bateria'] = '5000 mAh com Carregamento Rápido';
      specs['Câmera Traseira'] = 'Tripla 50MP + 12MP + 8MP';
      specs['Sistema Operacional'] = 'Android 13 / One UI';
      break;
    case 'mouse':
      specs['Tipo'] = nameUpper.includes('WIRELESS') || nameUpper.includes('CONNECT') ? 'Sem Fio (Wireless)' : 'Com Fio (USB)';
      specs['Resolução Máxima'] = '16000 DPI';
      specs['Iluminação'] = 'RGB Chroma customizável';
      specs['Quantidade de Botões'] = '6 Botões programáveis';
      break;
    case 'printers':
      specs['Tipo de Impressão'] = nameUpper.includes('LASER') ? 'Laser Monocromática' : 'Tanque de Tinta Colorida';
      specs['Funções'] = 'Multifuncional (Imprime, Copia, Digitaliza)';
      specs['Conectividade'] = 'Wi-Fi Direct, USB 2.0';
      specs['Velocidade de Impressão'] = 'Até 15 ppm (Colorido) / 33 ppm (P&B)';
      break;
    case 'processor':
      specs['Arquitetura'] = brand === 'Intel' ? 'x86_64 Core i7/i9' : 'x86_64 Ryzen 7/9';
      specs['Núcleos / Threads'] = '8 Cores / 16 Threads';
      specs['Clock Base'] = '3.6 GHz (Boost até 5.0 GHz)';
      specs['Socket'] = brand === 'Intel' ? 'LGA1700' : 'AM5';
      specs['Consumo (TDP)'] = '65W / 125W';
      break;
    case 'refrigerator':
      specs['Capacidade Total'] = '450 Litros';
      specs['Tipo de Degelo'] = 'Frost Free';
      specs['Painel Digital'] = 'Sim, com controle de temperatura';
      specs['Eficiência Energética'] = 'Procel Classe A+++';
      break;
    case 'speakers':
      specs['Potência de Saída'] = '40W RMS';
      specs['Duração da Bateria'] = 'Até 12 horas';
      specs['Conexões'] = 'Bluetooth 5.0, P2 Auxiliary, USB';
      specs['Resistência à Água'] = 'IPX7 à prova d\'água';
      break;
    case 'trimmers':
      specs['Material da Lâmina'] = 'Aço Inoxidável auto-afiável';
      specs['Autonomia da Bateria'] = 'Até 90 minutos de uso sem fio';
      specs['Tempo de Recarga'] = '2 horas (carga rápida)';
      specs['Acessórios Inclusos'] = '4 pentes de altura, escova de limpeza, óleo lubrificante';
      break;
    case 'watches':
      specs['Tela'] = 'AMOLED de 1.43 polegadas';
      specs['Sensores'] = 'Frequência Cardíaca, Oxigênio no Sangue (SpO2), Sono, Acelerômetro';
      specs['Duração da Bateria'] = 'Até 7 dias em uso misto';
      specs['Resistência à Água'] = '5 ATM (Resistente até 50 metros)';
      specs['GPS Integrado'] = nameUpper.includes('PRO') || nameUpper.includes('XTEND') ? 'Sim' : 'Não';
      break;
  }

  return { brand, specs };
}

function generateDescription(productName, category, brand) {
  return `O novo ${productName} da ${brand} redefine os padrões em sua categoria. Projetado para oferecer máxima performance, durabilidade e usabilidade no seu dia a dia. Com tecnologia de ponta desenvolvida pela ${brand}, este item traz recursos avançados, design ergonômico moderno e acabamento premium. Ideal tanto para profissionais exigentes quanto para uso doméstico. Garanta maior produtividade, entretenimento e conforto com a qualidade comprovada da ${brand} e o suporte Ollie Shop.`;
}

function main() {
  if (!fs.existsSync(PRODUCTS_DIR)) {
    console.error(`Diretório de produtos não encontrado: ${PRODUCTS_DIR}`);
    process.exit(1);
  }

  const db = {
    products: [],
    categories: [],
    banners: [],
    cart: [],
    wishlist: [],
    orders: []
  };

  // 1. Popular Categorias
  const categoriesList = fs.readdirSync(PRODUCTS_DIR).filter(item => {
    return fs.statSync(path.join(PRODUCTS_DIR, item)).isDirectory();
  });

  db.categories = categoriesList.map(cat => ({
    id: cat,
    name: categoryMeta[cat]?.name || cat,
    icon: categoryMeta[cat]?.icon || 'Package'
  }));

  // 2. Popular Produtos
  let productIdCounter = 1;

  categoriesList.forEach(category => {
    const categoryPath = path.join(PRODUCTS_DIR, category);
    const files = fs.readdirSync(categoryPath).filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ext === '.webp' || ext === '.png' || ext === '.jpg' || ext === '.jpeg';
    });

    // Agrupar arquivos por nome do produto
    const productGroups = {};

    files.forEach(file => {
      // Regex para encontrar "Nome do Produto X.ext" onde X é o número da foto
      const ext = path.extname(file);
      const baseNameWithoutExt = path.basename(file, ext);

      const match = baseNameWithoutExt.match(/^(.*?)(?:\s+(\d+))?$/);
      let productName = baseNameWithoutExt;
      let imgIndex = 1;

      if (match) {
        productName = match[1].trim();
        if (match[2]) {
          imgIndex = parseInt(match[2], 10);
        }
      }

      if (!productGroups[productName]) {
        productGroups[productName] = [];
      }
      // Armazenar objeto com index para ordenação e o caminho relativo
      productGroups[productName].push({
        index: imgIndex,
        path: `/products/${category}/${file}`
      });
    });

    // Criar registros de produtos
    Object.keys(productGroups).forEach(productName => {
      // Ordenar imagens pelo índice
      const imagesList = productGroups[productName]
        .sort((a, b) => a.index - b.index)
        .map(img => img.path);

      const meta = categoryMeta[category] || { minPrice: 100, maxPrice: 1000 };

      // Gerar preço aleatório mas consistente baseado no nome
      const seed = productName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const priceFactor = (seed % 100) / 100;
      const price = Math.round((meta.minPrice + (meta.maxPrice - meta.minPrice) * priceFactor) * 100) / 100;
      const originalPrice = Math.round(price * (1.15 + (seed % 15) / 100) * 100) / 100;

      const { brand, specs } = getBrandAndSpecs(productName, category);
      const description = generateDescription(productName, category, brand);

      const ratingValue = Math.round((4.0 + (seed % 10) / 10) * 10) / 10;
      const ratingCount = Math.round(15 + (seed % 480));

      const isFeatured = (seed % 7) === 0; // ~14% de chance de destaque
      const isFlashDeal = (seed % 5) === 0; // ~20% de chance de oferta relâmpago
      const discountPercentage = Math.round(((originalPrice - price) / originalPrice) * 100);

      db.products.push({
        id: `prod-${productIdCounter++}`,
        name: productName,
        category: category,
        images: imagesList,
        price: price,
        originalPrice: originalPrice,
        discountPercentage: discountPercentage,
        rating: ratingValue,
        ratingCount: ratingCount,
        brand: brand,
        description: description,
        specifications: specs,
        stock: Math.round(3 + (seed % 25)),
        featured: isFeatured,
        flashDeal: isFlashDeal,
        salesCount: Math.round(10 + (seed % 800))
      });
    });
  });

  // 3. Popular Banners
  if (fs.existsSync(BANNERS_DIR)) {
    const bannerFiles = fs.readdirSync(BANNERS_DIR).filter(file => {
      const ext = path.extname(file).toLowerCase();
      // Filtrar arquivos apenas para desktop normais (não _mobile)
      return (ext === '.webp' || ext === '.png' || ext === '.jpg' || ext === '.jpeg') && !file.includes('_mobile');
    });

    db.banners = bannerFiles.map((file, idx) => {
      const ext = path.extname(file);
      const baseName = path.basename(file, ext);
      const mobileFile = `${baseName}_mobile`;

      // Tentar encontrar o correspondente mobile
      const allFiles = fs.readdirSync(BANNERS_DIR);
      const matchedMobile = allFiles.find(f => f.startsWith(mobileFile));

      return {
        id: `banner-${idx + 1}`,
        title: `Oferta Incrível Ollie Shop ${idx + 1}`,
        subtitle: 'As melhores marcas com descontos exclusivos e frete rápido para todo o Brasil.',
        image: `/banner/${file}`,
        mobileImage: matchedMobile ? `/banner/${matchedMobile}` : `/banner/${file}`,
        link: '#sales'
      };
    });
  }

  // Gravar arquivo
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(db, null, 2), 'utf-8');
  console.log(`Sucesso: Banco de dados db.json gerado com ${db.products.length} produtos, ${db.categories.length} categorias e ${db.banners.length} banners.`);
}

main();