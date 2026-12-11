import { supabaseFunctions } from './storeService.ts';
import { supabaseProductImageUrl } from '../../utils/supabaseImage';

export async function getStoreByUserName(
    setProductsArray: (products: any) => void,
    username: string,
    setSellerInfo?: (info: any) => void
) {
    const res: any = await supabaseFunctions.getSellersProducts(username)

    if (res === null) {
        const AMAKA_PRODUCTS = [
            { id: 'p1', name: 'Silk Ankara Wrap Dress', price: 35000, img: 'p1-ankara-wrap.jpg', image_url: supabaseProductImageUrl('p1-ankara-wrap.jpg') },
            { id: 'p2', name: 'Two-Piece Luxury Set', price: 48000, img: 'p2-two-piece.jpg', image_url: supabaseProductImageUrl('p2-two-piece.jpg') },
            { id: 'p3', name: 'Handcrafted Statement Earrings', price: 12000, img: 'p3-earrings.jpg', image_url: supabaseProductImageUrl('p3-earrings.jpg') },
            { id: 'p4', name: 'Emerald Silk Jumpsuit', price: 55000, img: 'p4-silk-jumpsuit.jpg', image_url: supabaseProductImageUrl('p4-silk-jumpsuit.jpg') },
            { id: 'p5', name: 'Royal Velvet Corset Gown', price: 75000, img: 'p5-velvet-gown.jpg', image_url: supabaseProductImageUrl('p5-velvet-gown.jpg') },
            { id: 'p6', name: 'Satin Backless Maxi Dress', price: 42000, img: 'p6-satin-dress.jpg', image_url: supabaseProductImageUrl('p6-satin-dress.jpg') },
            { id: 'p7', name: 'Boho Summer Print Dress', price: 28000, img: 'p7-summer-maxi.jpg', image_url: supabaseProductImageUrl('p7-summer-maxi.jpg') },
            { id: 'p8', name: 'Stiletto Designer Heels', price: 65000, img: 'p8-designer-heels.jpg', image_url: supabaseProductImageUrl('p8-designer-heels.jpg') },
            { id: 'p9', name: 'Genuine Leather Work Tote', price: 50000, img: 'p9-leather-tote.jpg', image_url: supabaseProductImageUrl('p9-leather-tote.jpg') },
            { id: 'p10', name: '18k Gold Layered Necklace', price: 38000, img: 'p10-gold-necklace.jpg', image_url: supabaseProductImageUrl('p10-gold-necklace.jpg') },
            { id: 'p11', name: 'French Vanilla Perfume Oil', price: 22000, img: 'p11-perfume-oil.jpg', image_url: supabaseProductImageUrl('p11-perfume-oil.jpg') },
            { id: 'p12', name: 'Oud Royal Arabian Oil (12ml)', price: 35000, img: 'p12-lip-gloss-set.jpg', image_url: supabaseProductImageUrl('p12-lip-gloss-set.jpg') }
        ];
        setProductsArray(AMAKA_PRODUCTS)
    }
    if (res) {
        setProductsArray(res.products)
        if (setSellerInfo) {
            const { products, ...sellerInfo } = res;
            setSellerInfo(sellerInfo);
        }
    }
}
