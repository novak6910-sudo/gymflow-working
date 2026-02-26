export interface Product {
  id: string
  name: string
  description: string
  priceInCents: number
}

export const PRODUCTS: Product[] = [
  {
    id: "flow-gym-premium",
    name: "Flow Gym Premium",
    description: "Unlimited AI workout plans, advanced analytics, bonus XP, PDF export, and cloud sync.",
    priceInCents: 299, // €2.99
  },
]
