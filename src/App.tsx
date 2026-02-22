import { useState, useEffect, useRef } from 'react'
import { DataTable } from 'primereact/datatable'
import { Column } from 'primereact/column'
import { OverlayPanel } from 'primereact/overlaypanel'
import { Button } from 'primereact/button'
import { InputNumber } from 'primereact/inputnumber'

interface Artwork {
  id: number
  title: string
  place_of_origin: string
  artist_display: string
  inscriptions: string
  date_start: number
  date_end: number
}

function App() {
  const [artworks, setArtworks] = useState<Artwork[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalRecords, setTotalRecords] = useState(0)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [pendingCount, setPendingCount] = useState(0)
  const [selectCount, setSelectCount] = useState<number>(0)
  const op = useRef<OverlayPanel>(null)

  useEffect(() => {
    fetch(`https://api.artic.edu/api/v1/artworks?page=${currentPage}`)
      .then(res => res.json())
      .then(data => {
        setArtworks(data.data)
        setTotalRecords(data.pagination.total)
      })
  }, [currentPage])

  useEffect(() => {
    if (pendingCount > 0 && artworks.length > 0) {
      const toSelect = artworks.slice(0, pendingCount)
      setSelectedIds(prev => {
        const updated = new Set(prev)
        toSelect.forEach(a => updated.add(a.id))
        return updated
      })
      setPendingCount(prev => Math.max(0, prev - toSelect.length))
    }
  }, [artworks])

  const selectedRows = artworks.filter(a => selectedIds.has(a.id))

  const onSelectionChange = (e: any) => {
    const newSelected = e.value as Artwork[]
    const currentIds = new Set(artworks.map(a => a.id))
    setSelectedIds(prev => {
      const updated = new Set(prev)
      currentIds.forEach(id => updated.delete(id))
      newSelected.forEach(a => updated.add(a.id))
      return updated
    })
  }

  const onPage = (e: any) => {
    setCurrentPage(Math.floor(e.first / 12) + 1)
  }

  const handleCustomSelect = () => {
    if (!selectCount || selectCount <= 0) return
    const toSelect = artworks.slice(0, Math.min(selectCount, artworks.length))
    setSelectedIds(prev => {
      const updated = new Set(prev)
      toSelect.forEach(a => updated.add(a.id))
      return updated
    })
    const remaining = selectCount - toSelect.length
    setPendingCount(remaining)
    op.current?.hide()
    setSelectCount(0)
  }

  const checkboxHeader = (
  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
    <i
      className="pi pi-chevron-down"
      style={{ fontSize: '0.75rem', cursor: 'pointer' }}
      onClick={(e) => op.current?.toggle(e)}
    />
  </div>
)

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Artwork Table</h1>
      <p>Selected: {selectedIds.size} rows</p>
      <DataTable
        value={artworks}
        dataKey="id"
        paginator
        rows={12}
        totalRecords={totalRecords}
        lazy
        first={(currentPage - 1) * 12}
        onPage={onPage}
        selection={selectedRows}
        onSelectionChange={onSelectionChange}
        selectionMode="multiple"
      >
        <Column
          header={checkboxHeader}
          selectionMode="multiple"
          style={{ width: '3rem' }}
        />
        <Column field="title" header="Title" />
        <Column field="place_of_origin" header="Place of Origin" />
        <Column field="artist_display" header="Artist" />
        <Column field="inscriptions" header="Inscriptions" />
        <Column field="date_start" header="Start Date" />
        <Column field="date_end" header="End Date" />
      </DataTable>

      <OverlayPanel ref={op} style={{ width: '350px' }}>
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem' }}>
    <h3 style={{ margin: 0 }}>Select Multiple Rows</h3>
    <p style={{ margin: 0, color: '#666', fontSize: '0.9rem' }}>
      Enter number of rows to select across all pages
    </p>
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <InputNumber
        value={selectCount}
        onValueChange={(e) => setSelectCount(e.value ?? 0)}
        placeholder="e.g., 20"
        min={1}
        style={{ flex: 1 }}
        inputStyle={{ width: '100%' }}
      />
      <Button label="Select" onClick={handleCustomSelect} style={{ whiteSpace: 'nowrap' }} />
    </div>
  </div>
</OverlayPanel>
    </div>
  )
}

export default App