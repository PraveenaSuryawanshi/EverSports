// components/Pagination.tsx
'use client'

import React from 'react'

type PageInfo = {
    hasNextPage: boolean
    hasPreviousPage: boolean
    startCursor?: string | null
    endCursor?: string | null
}

interface Props {
    pageInfo: PageInfo | undefined
    onNext: () => void
    onPrev: () => void
    loading?: boolean
    className?: string
}

export default function Pagination({
    pageInfo,
    onNext,
    onPrev,
    loading,
    className,
}: Props) {
    const disabledPrev = loading || !pageInfo?.hasPreviousPage
    const disabledNext = loading || !pageInfo?.hasNextPage

    return (
        <div className={`flex items-center justify-end gap-2 ${className ?? ''}`}>
            <button
                onClick={onPrev}
                disabled={disabledPrev}
                className={`px-3 py-2 text-sm rounded-md border ${disabledPrev
                        ? 'text-gray-400 border-gray-200 bg-gray-50 cursor-not-allowed'
                        : 'text-gray-700 border-gray-300 bg-white hover:bg-gray-50'
                    }`}
                aria-label="Previous page"
            >
                ← Previous
            </button>

            <button
                onClick={onNext}
                disabled={disabledNext}
                className={`px-3 py-2 text-sm rounded-md border ${disabledNext
                        ? 'text-gray-400 border-gray-200 bg-gray-50 cursor-not-allowed'
                        : 'text-gray-700 border-gray-300 bg-white hover:bg-gray-50'
                    }`}
                aria-label="Next page"
            >
                Next →
            </button>
        </div>
    )
}
