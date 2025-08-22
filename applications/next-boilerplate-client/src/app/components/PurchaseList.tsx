// components/PurchaseList.tsx
'use client'

import { faker } from '@faker-js/faker'

interface Purchase {
    id: string
    date: string
    user: {
        id: string
        firstName: string
        lastName: string
        email: string
    }
    product: {
        id: string
        name: string
    }
}

interface Props {
    purchases: Purchase[]
}
const avatar = faker.image.avatar(); 
const fixed = avatar.replace("cloudflare-ipfs.com", "ipfs.io");

export default function PurchaseList({ purchases }: Props) {
    return (
        <div className="m-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {purchases.map((purchase) => (
                <div
                    key={purchase.id}
                    className="bg-white border rounded-lg shadow-sm hover:shadow-md transition p-6 flex flex-col justify-between"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-lg font-medium text-gray-900">
                                {purchase.product.name}
                            </h3>
                            <p className="text-sm text-gray-600">
                                Purchased by {purchase.user.firstName} {purchase.user.lastName} ({purchase.user.email})
                            </p>
                            <p className="text-sm text-gray-500">
                                on {new Date(purchase.date).toLocaleDateString()}
                            </p>
                        </div>
                        <img
                            src={fixed}
                            alt="Product avatar"
                            className="w-12 h-12 rounded-full object-cover"
                        />
                    </div>

                    <div className="mt-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Purchased
                        </span>
                    </div>
                </div>
            ))}
        </div>
    )
}
