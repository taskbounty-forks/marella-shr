import defaults from './defaults'

describe('defaults', () => {
  it('should have correct method', () => {
    expect(defaults.method).toBe('get')
  })

  it('should have correct headers', () => {
    expect(defaults.headers.Accept).toBe('application/json, text/plain, */*')
    expect(defaults.headers['Content-Type']).toBe('application/x-www-form-urlencoded;charset=utf-8')
  })

  it('should have transformRequest function that returns data as-is', () => {
    const data = { key: 'value' }
    expect(defaults.transformRequest(data)).toBe(data)
    expect(defaults.transformRequest(null)).toBe(null)
    expect(defaults.transformRequest(undefined)).toBe(undefined)
    expect(defaults.transformRequest('string')).toBe('string')
  })

  it('should have transformResponse function that returns data as-is', () => {
    const data = { key: 'value' }
    expect(defaults.transformResponse(data)).toBe(data)
    expect(defaults.transformResponse(null)).toBe(null)
    expect(defaults.transformResponse(undefined)).toBe(undefined)
    expect(defaults.transformResponse('string')).toBe('string')
  })

  it('should have isValid function that checks status', () => {
    expect(defaults.isValid({ status: 200 })).toBe(true)
    expect(defaults.isValid({ status: 201 })).toBe(true)
    expect(defaults.isValid({ status: 299 })).toBe(true)
    expect(defaults.isValid({ status: 199 })).toBe(false)
    expect(defaults.isValid({ status: 300 })).toBe(false)
    expect(defaults.isValid({ status: 400 })).toBe(false)
    expect(defaults.isValid({ status: 500 })).toBe(false)
  })

  it('should have correct timeout', () => {
    expect(defaults.timeout).toBe(0)
  })

  it('should have correct withCredentials', () => {
    expect(defaults.withCredentials).toBe(false)
  })

  it('should have correct responseType', () => {
    expect(defaults.responseType).toBe('json')
  })

  it('should have _xhr function that returns XMLHttpRequest', () => {
    const xhr = defaults._xhr()
    expect(xhr).toBeInstanceOf(XMLHttpRequest)
  })
})
