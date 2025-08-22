'use client';
import { useCallback, useEffect, useRef, useState } from "react";
import Style from './MultiSelect.module.css'
import { IoSearchOutline } from "react-icons/io5";
import { FaAngleDown, FaAngleUp } from "react-icons/fa6";

export interface selectedItems {
    id: string,
    name: string,
    [key: string]: any
}

interface MultiSelectProps {
    items: selectedItems[],
    selectedItems: string[],
    onSelectionChange: (selectedIds: string[]) => void,
    label: string,
    onSearch: (searchTerm: string) => void
    loading?: boolean
}

export const MultiSelect = ({ items, selectedItems, onSelectionChange, label, onSearch, loading = false }: MultiSelectProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('')
    const [internalSelectedItems, setInternalSelectedItems] = useState<string[]>(selectedItems)
    const dropdownRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setInternalSelectedItems(selectedItems)
    }, [selectedItems])

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                handleCancel()
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [])

    useEffect(() => {
        const timer = setTimeout(() => {
            onSearch(searchTerm)
        }, 300);
        return () => clearTimeout(timer)
    }, [searchTerm, onSearch])

    const handleItemToggle = useCallback((itemId: any) => {
        setInternalSelectedItems(prev => prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId])
    }, [])

    const handleSelectAll = () => {
        const allVisiableIds = items.map(items => items.id)
        setInternalSelectedItems(allVisiableIds)
    }

    const handleDeselectAll = () => {
        setInternalSelectedItems([])
    }

    const handleApply = () => {
        onSelectionChange(internalSelectedItems)
        setIsOpen(false)
    }

    const handleCancel = () => {
        setInternalSelectedItems(selectedItems)
        setSearchTerm('')
        setIsOpen(false)
    }

    const allVisibleSelected = items.length > 0 && items.every(item => internalSelectedItems.includes(item.id))
    const someVisibleSelected = items.length > 0 && items.some(item => internalSelectedItems.includes(item.id))

    return (
        <div className="relative" ref={dropdownRef}>
            <button onClick={() => setIsOpen(!isOpen)} className={`flex justify-between items-center w-full px-4 py-2 text-left border border-gray-300 rounded-md bg-white shadow-sm focus:outline-none ${isOpen && Style.searchInput}`}>
                <span className={isOpen ? Style.label : ''}>
                    {selectedItems.length > 0
                        ? `${selectedItems.length} selected`
                        : label
                    }
                </span>
                {!isOpen ? <FaAngleDown /> : <FaAngleUp className={Style.label} />}
            </button>
            {isOpen && (
                <>
                    <div className="absolute top-full left-0 right-0 border bg-white shadow-lg z-10 mt-1 rounded">
                        <div className="p-2 flex border-b items-center">
                            <IoSearchOutline />
                            <input type="text" placeholder="Search..." className="p-2 w-full" value={searchTerm} onChange={(e) => setSearchTerm((e.target.value))} />
                        </div>

                        <div className="p-2 border-b">
                            <label className="flex items-center px-2 py-1 hover:bg-gray-50 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={allVisibleSelected}
                                    ref={(input) => {
                                        if (input) {
                                            input.indeterminate = someVisibleSelected && !allVisibleSelected;
                                        }
                                    }}
                                    onChange={() => allVisibleSelected ? handleDeselectAll() : handleSelectAll()}
                                    className="h-4 w-4 border-gray-300 rounded appearance-none hidden"
                                />
                                <span className={`${Style.customCheckbox}`}></span>
                                <span className="ml-2 block text-md">Select All</span>
                            </label>
                        </div>

                        {loading && (
                            <div className="p-4 text-center text-grey-500">
                                Loading....
                            </div>
                        )}

                        {!loading && (
                            <div className="max-h-60 overflow-y-auto">
                                {items.length === 0 ? (
                                    <div className="p-4 text-center text-gray-500">
                                        No items found
                                    </div>
                                ) : (
                                    <ul>
                                        {items.map((item) => (
                                            <li key={item.id} className="border-b last:border-b-0">
                                                <label className="flex items-center px-4 py-2 hover:bg-gray-50 cursor-pointer">
                                                    <input type="checkbox"
                                                        checked={internalSelectedItems.includes(item.id)}
                                                        onChange={() => handleItemToggle(item.id)}
                                                        className={`h-4 w-4 border-gray-300 rounded appearance-none hidden`} />
                                                    <span className={Style.customCheckbox}></span>
                                                    <span className="ml-3 block text-md">{item.name}</span>
                                                </label>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}

                        <div className="flex justify-between p-2 border-t">
                            <button type="button" className="px-4 py-2 text-sm font-medium text-gray-700 rounded-md" onClick={handleCancel}>
                                Cancel
                            </button>
                            <button type="button" onClick={handleApply} className={`${Style.GreenBtn} px-4 py-2 text-sm font-medium text-white rounded-md`}>
                                Apply
                            </button>
                        </div>
                    </div>
                </>

            )}
        </div>

    )

}
