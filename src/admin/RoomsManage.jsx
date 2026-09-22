import { useEffect, useState } from 'react'
import { adminApi } from './adminApi'
import { formatINR } from '../lib/format'
import './RoomsManage.css'

const MAX_IMAGES = 6

const EMPTY_FORM = {
  name: '', pricePerNight: '', roomCount: 1, maxGuests: 2, beds: '', description: '', images: [], featuresText: '',
}

export default function RoomsManage() {
  const [rooms, setRooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const load = () => {
    setLoading(true)
    adminApi.listRooms().then(setRooms).catch(err => setError(err.message)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleImagesSelect = async e => {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    const remainingSlots = MAX_IMAGES - form.images.length
    if (remainingSlots <= 0) {
      setUploadError(`Maximum ${MAX_IMAGES} images reached — remove one before adding another.`)
      e.target.value = ''
      return
    }

    const filesToUpload = files.slice(0, remainingSlots)
    setUploadError('')
    setUploading(true)
    try {
      for (const file of filesToUpload) {
        const { url } = await adminApi.uploadImage(file)
        setForm(f => ({ ...f, images: [...f.images, url] }))
      }
      if (files.length > filesToUpload.length) {
        setUploadError(`Only added ${filesToUpload.length} of ${files.length} selected — maximum ${MAX_IMAGES} images per room.`)
      }
    } catch (err) {
      setUploadError(err.message)
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const removeImage = index => {
    setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== index) }))
  }

  const startEdit = room => {
    setEditingId(room.id)
    setForm({
      name: room.name,
      pricePerNight: room.pricePerNight,
      roomCount: room.roomCount,
      maxGuests: room.maxGuests,
      beds: room.beds || '',
      description: room.description || '',
      images: room.images || [],
      featuresText: (room.features || []).join(', '),
    })
    setUploadError('')
  }

  const resetForm = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setUploadError('')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name,
      pricePerNight: Number(form.pricePerNight),
      roomCount: Number(form.roomCount) || 1,
      maxGuests: Number(form.maxGuests),
      beds: form.beds,
      description: form.description,
      images: form.images,
      features: form.featuresText.split(',').map(s => s.trim()).filter(Boolean),
    }
    try {
      if (editingId) {
        await adminApi.updateRoom(editingId, payload)
      } else {
        await adminApi.createRoom(payload)
      }
      resetForm()
      load()
    } catch (err) {
      alert(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async id => {
    if (!confirm('Deactivate this room? It will stop appearing on the public site.')) return
    try {
      await adminApi.deactivateRoom(id)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleReactivate = async id => {
    try {
      await adminApi.reactivateRoom(id)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  const handleDelete = async id => {
    if (!confirm('Permanently delete this room? This cannot be undone.')) return
    try {
      await adminApi.deleteRoom(id)
      load()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div className="rooms-manage">
      <h1>Rooms</h1>

      <form className="rooms-manage__form" onSubmit={handleSubmit}>
        <h3>{editingId ? 'Edit Room' : 'Add New Room'}</h3>
        <p className="rooms-manage__hint">Room Count is how many identical physical rooms of this type you have (e.g. 3 identical Couple Rooms). Guests can book any of them until all are taken for the same dates.</p>
        <div className="rooms-manage__grid">
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label>
            Price / Night (₹)
            <input name="pricePerNight" type="number" min="0" value={form.pricePerNight} onChange={handleChange} required />
          </label>
          <label>
            Room Count
            <input name="roomCount" type="number" min="1" value={form.roomCount} onChange={handleChange} required />
          </label>
          <label>
            Max Guests
            <input name="maxGuests" type="number" min="1" value={form.maxGuests} onChange={handleChange} required />
          </label>
          <label>
            Beds
            <input name="beds" value={form.beds} onChange={handleChange} placeholder="e.g. 1 Bed" />
          </label>
          <label className="rooms-manage__full">
            Room Images <span className="rooms-manage__optional">(up to {MAX_IMAGES}, first one is the cover photo)</span>
            <div className="rooms-manage__image-grid">
              {form.images.map((url, i) => (
                <div key={url} className="rooms-manage__image-slot">
                  <img src={url} alt={`Room ${i + 1}`} className="rooms-manage__image-preview" />
                  {i === 0 && <span className="rooms-manage__cover-badge">Cover</span>}
                  <button type="button" className="rooms-manage__image-remove" onClick={() => removeImage(i)} aria-label="Remove image">
                    &#x2715;
                  </button>
                </div>
              ))}
            </div>
            {form.images.length < MAX_IMAGES && (
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                onChange={handleImagesSelect}
                disabled={uploading}
              />
            )}
            {uploading && <span className="rooms-manage__upload-status">Uploading…</span>}
            {uploadError && <span className="rooms-manage__upload-error">{uploadError}</span>}
          </label>
          <label className="rooms-manage__full">
            Features (comma-separated)
            <input name="featuresText" value={form.featuresText} onChange={handleChange} placeholder="Free WiFi, AC + Fan, Breakfast Included" />
          </label>
          <label className="rooms-manage__full">
            Description
            <textarea name="description" rows={3} value={form.description} onChange={handleChange} />
          </label>
        </div>
        <div className="rooms-manage__form-actions">
          <button type="submit" disabled={saving}>{editingId ? 'Save Changes' : 'Add Room'}</button>
          {editingId && <button type="button" className="secondary" onClick={resetForm}>Cancel</button>}
        </div>
      </form>

      {loading && <p>Loading…</p>}
      {error && <p className="rooms-manage__error">{error}</p>}

      {!loading && !error && (
        <div className="rooms-manage__list">
          {rooms.map(room => (
            <div key={room.id} className={`rooms-manage__card ${!room.isActive ? 'is-inactive' : ''}`}>
              {room.images?.[0] && (
                <img src={room.images[0]} alt={room.name} className="rooms-manage__card-thumb" />
              )}
              <div className="rooms-manage__card-info">
                <h4>{room.name} {!room.isActive && <span className="tag">Inactive</span>}</h4>
                <p>
                  {formatINR(room.pricePerNight)}/night · {room.roomCount} {room.roomCount === 1 ? 'room' : 'rooms'} · {room.maxGuests} guests · {room.beds}
                  {room.images?.length > 1 && ` · ${room.images.length} photos`}
                </p>
              </div>
              <div className="rooms-manage__card-actions">
                <button onClick={() => startEdit(room)}>Edit</button>
                {room.isActive ? (
                  <button className="danger" onClick={() => handleDeactivate(room.id)}>Deactivate</button>
                ) : (
                  <>
                    <button onClick={() => handleReactivate(room.id)}>Reactivate</button>
                    <button className="danger" onClick={() => handleDelete(room.id)}>Delete</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
