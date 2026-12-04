import { useEffect, useRef, useState } from 'react'
import { Upload, X } from 'lucide-react'

const MAX_FILE_SIZE = 5 * 1024 * 1024
const MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
const EXTENSIONS = new Set(['jpg', 'jpeg', 'png', 'webp', 'pdf'])

function isPdf(fileOrUrl) {
  if (fileOrUrl instanceof File) return fileOrUrl.type === 'application/pdf' || fileOrUrl.name.toLowerCase().endsWith('.pdf')
  return typeof fileOrUrl === 'string' && /\.pdf(?:$|\?)/i.test(fileOrUrl)
}

export default function CloudinaryUpload({ label, value, onChange, required = false, error, help }) {
  const inputRef = useRef(null)
  const inputId = useRef(`cloudinary-upload-${Math.random().toString(36).slice(2)}`)
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [preview, setPreview] = useState('')

  useEffect(() => {
    if (!file || file.type === 'application/pdf') {
      setPreview('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const upload = (selectedFile) => {
    setUploadError('')
    if (!selectedFile) return

    const extension = selectedFile.name.split('.').pop()?.toLowerCase()
    const mimeType = selectedFile.type || (extension === 'jpg' || extension === 'jpeg' ? 'image/jpeg' : extension === 'png' ? 'image/png' : extension === 'webp' ? 'image/webp' : extension === 'pdf' ? 'application/pdf' : '')
    if (!EXTENSIONS.has(extension) || !MIME_TYPES.has(mimeType)) {
      setUploadError('El archivo debe ser JPG, PNG, WEBP o PDF.')
      return
    }
    if (selectedFile.size > MAX_FILE_SIZE) {
      setUploadError('El archivo no puede superar los 5 MB.')
      return
    }

    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET
    if (!cloudName || !uploadPreset) {
      setUploadError('Falta configurar VITE_CLOUDINARY_CLOUD_NAME o VITE_CLOUDINARY_UPLOAD_PRESET.')
      return
    }

    setFile(selectedFile)
    setProgress(0)
    setUploading(true)
    const body = new FormData()
    body.append('file', selectedFile)
    body.append('upload_preset', uploadPreset)

    const request = new XMLHttpRequest()
    request.open('POST', `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/auto/upload`)
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100))
    }
    request.onload = () => {
      let response
      try {
        response = JSON.parse(request.responseText)
      } catch {
        setUploadError('Cloudinary devolvió una respuesta no válida.')
        setUploading(false)
        return
      }
      if (request.status < 200 || request.status >= 300 || !response.secure_url) {
        setUploadError(response.error?.message || 'No se pudo subir el archivo a Cloudinary.')
        setUploading(false)
        return
      }
      onChange(response.secure_url)
      setProgress(100)
      setUploading(false)
    }
    request.onerror = () => {
      setUploadError('No se pudo conectar con Cloudinary. Revisa tu conexión e inténtalo de nuevo.')
      setUploading(false)
    }
    request.send(body)
  }

  const clear = () => {
    onChange('')
    setFile(null)
    setProgress(0)
    setUploadError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const source = file && (uploading || uploadError) ? preview || value : value || preview
  const pdf = isPdf(file || value)

  return (
    <div>
      <span className="block text-xs font-semibold text-[#607080]">{label}{required && <span aria-hidden="true"> *</span>}</span>
      <div className="mt-1 rounded-lg border border-dashed border-slate-300 p-4">
        <input
          ref={inputRef}
          id={inputId.current}
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.pdf,image/jpeg,image/png,image/webp,application/pdf"
          className="sr-only"
          aria-label={`Elegir ${label.toLowerCase()}`}
          onChange={(event) => {
            const selectedFile = event.target.files?.[0]
            event.target.value = ''
            upload(selectedFile)
          }}
        />
        {source && (
          <div className="flex flex-wrap items-center gap-3">
            {pdf
              ? <a href={value || source} target="_blank" rel="noreferrer" className="text-sm font-semibold text-brand underline">Ver documento PDF</a>
              : <img src={source} alt={`Vista previa: ${label.toLowerCase()}`} className="h-20 w-20 rounded-md border border-slate-200 object-cover" />}
            {value && !uploading && <button type="button" onClick={clear} className="inline-flex items-center gap-1 text-xs font-semibold text-red-700"><X size={14} /> Quitar</button>}
          </div>
        )}
        <label
          htmlFor={inputId.current}
          className={`flex cursor-pointer flex-col items-center gap-1 text-center text-sm text-slate-600 ${source ? 'mt-3' : ''}`}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault()
            upload(event.dataTransfer.files?.[0])
          }}
        >
          <Upload size={19} className="text-brand" />
          <span>{source ? 'Arrastra otro archivo o haz clic para reemplazarlo' : <><strong>Arrastra un archivo</strong> o haz clic para elegirlo</>}</span>
          <span className="text-xs text-muted">JPG, PNG, WEBP o PDF · Máximo 5 MB</span>
        </label>
        {uploading && (
          <div className="mt-3" role="status" aria-live="polite">
            <div className="mb-1 flex justify-between text-xs text-muted"><span>Subiendo archivo…</span><span>{progress}%</span></div>
            <progress className="h-2 w-full accent-[#1d3557]" max="100" value={progress} />
          </div>
        )}
      </div>
      {help && <p className="mt-1 text-xs text-muted">{help}</p>}
      {(uploadError || error) && <p role="alert" className="mt-1 text-xs font-medium text-[#c62828]">{uploadError || error}</p>}
    </div>
  )
}
