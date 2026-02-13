export type FontPreset = 'modern' | 'classic' | 'rounded' | 'minimal'
export type BadgePreset = 'rounded-rect' | 'circle' | 'banner' | 'underline'

export interface ShopSettings {
  id: string
  shopName: string
  ownerPhone: string
  currency: string
  fontPreset: FontPreset
  badgePreset: BadgePreset
  primaryColor: string
}

export type UpdateShopSettingsRequest = Partial<Omit<ShopSettings, 'id'>>
