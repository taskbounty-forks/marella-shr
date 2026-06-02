import request from './xhr'

describe('xhr events', () => {
  const url = 'https://api.example.com/data'
  const method = 'GET'

  const createMockXHR = () => {
    const xhr = {
      open: jest.fn(),
      send: jest.fn(),
      setRequestHeader: jest.fn(),
      addEventListener: jest.fn(),
      upload: {
        addEventListener: jest.fn(),
      },
      onload: null,
      onerror: null,
      ontimeout: null,
      onabort: null,
      status: 0,
      statusText: '',
      response: null,
      responseText: '',
      timeout: 0,
      withCredentials: false,
      responseType: '',
    }
    return xhr
  }

  it('should resolve on successful load', async () => {
    const xhr = createMockXHR()
    const options = {
      method,
      _xhr: () => xhr,
    }

    const promise = request(url, options)

    // Simulate successful load
    xhr.status = 200
    xhr.statusText = 'OK'
    xhr.response = { data: 'success' }
    xhr.responseText = '{"data": "success"}'
    xhr.onload()

    const response = await promise
    expect(response.status).toBe(200)
    expect(response.statusText).toBe('OK')
    expect(response.data).toEqual({ data: 'success' })
  })

  it('should use responseText when response is not available', async () => {
    const xhr = createMockXHR()
    delete xhr.response
    const options = {
      method,
      _xhr: () => xhr,
    }

    const promise = request(url, options)

    xhr.status = 200
    xhr.statusText = 'OK'
    xhr.responseText = 'plain text response'
    xhr.onload()

    const response = await promise
    expect(response.data).toBe('plain text response')
  })

  it('should reject on network error', async () => {
    const xhr = createMockXHR()
    const options = {
      method,
      _xhr: () => xhr,
    }

    const promise = request(url, options)

    xhr.onerror()

    await expect(promise).rejects.toThrow('Network request failed')
  })

  it('should reject on timeout', async () => {
    const xhr = createMockXHR()
    const options = {
      method,
      _xhr: () => xhr,
    }

    const promise = request(url, options)

    xhr.ontimeout()

    await expect(promise).rejects.toThrow('Network request failed')
  })

  it('should reject on abort', async () => {
    const xhr = createMockXHR()
    const options = {
      method,
      _xhr: () => xhr,
    }

    const promise = request(url, options)

    xhr.onabort()

    await expect(promise).rejects.toThrow('Network request aborted')
  })

  it('should attach onDownloadProgress listener', () => {
    const xhr = createMockXHR()
    const onDownloadProgress = jest.fn()
    const options = {
      method,
      _xhr: () => xhr,
      onDownloadProgress,
    }

    request(url, options)

    expect(xhr.addEventListener).toHaveBeenCalledWith('progress', onDownloadProgress)
  })

  it('should attach onUploadProgress listener when upload is available', () => {
    const xhr = createMockXHR()
    const onUploadProgress = jest.fn()
    const options = {
      method,
      _xhr: () => xhr,
      onUploadProgress,
    }

    request(url, options)

    expect(xhr.upload.addEventListener).toHaveBeenCalledWith('progress', onUploadProgress)
  })

  it('should not attach onUploadProgress listener when upload is not available', () => {
    const xhr = createMockXHR()
    delete xhr.upload
    const onUploadProgress = jest.fn()
    const options = {
      method,
      _xhr: () => xhr,
      onUploadProgress,
    }

    request(url, options)

    // No error should be thrown
    expect(xhr.open).toHaveBeenCalled()
  })

  it('should send data when provided', () => {
    const xhr = createMockXHR()
    const data = 'key=value'
    const options = {
      method: 'POST',
      _xhr: () => xhr,
      data,
    }

    request(url, options)

    expect(xhr.send).toHaveBeenCalledWith(data)
  })

  it('should not set headers when setRequestHeader is not available', () => {
    const xhr = createMockXHR()
    delete xhr.setRequestHeader
    const options = {
      method,
      _xhr: () => xhr,
      headers: { 'Content-Type': 'application/json' },
    }

    // Should not throw error
    request(url, options)
    expect(xhr.open).toHaveBeenCalled()
  })
})
