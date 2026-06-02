import { create, append } from '.'

describe('shr advanced features', () => {
  const url = 'https://api.example.com/test'

  const createMockAdapter = (response = { status: 200, data: 'success' }) => {
    const adapter = jest.fn()
    adapter.mockResolvedValue(response)
    return adapter
  }

  describe('transformRequest', () => {
    it('should call transformRequest for GET params', async () => {
      const transformRequest = jest.fn((data) => ({ transformed: true, ...data }))
      const client = create({ transformRequest })
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const params = { key: 'value' }
      await client.get(url, params)

      expect(transformRequest).toHaveBeenCalled()
      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.params).toEqual({ transformed: true, key: 'value' })
    })

    it('should call transformRequest for POST data', async () => {
      const transformRequest = jest.fn((data) => ({ transformed: true, ...data }))
      const client = create({ transformRequest })
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const data = { key: 'value' }
      await client.post(url, data)

      expect(transformRequest).toHaveBeenCalled()
      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.data).toContain('transformed=true')
    })
  })

  describe('transformResponse', () => {
    it('should call transformResponse on successful response', async () => {
      const transformResponse = jest.fn((data) => ({ transformed: data }))
      const client = create({ transformResponse })
      const adapter = createMockAdapter({ status: 200, data: 'original' })
      client.setAdapter(adapter)

      const response = await client.get(url)

      expect(transformResponse).toHaveBeenCalledWith('original', expect.any(Object))
      expect(response.data).toEqual({ transformed: 'original' })
    })

    it('should not call transformResponse on invalid response', async () => {
      const transformResponse = jest.fn((data) => ({ transformed: data }))
      const client = create({ transformResponse, isValid: () => false })
      const adapter = createMockAdapter({ status: 404, data: 'not found' })
      client.setAdapter(adapter)

      await expect(client.get(url)).rejects.toThrow('Invalid response')
      expect(transformResponse).not.toHaveBeenCalled()
    })
  })

  describe('FormData handling', () => {
    it('should handle FormData in transformData', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const formData = new FormData()
      formData.append('key', 'value')

      await client.post(url, formData)

      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.data).toBe(formData)
      expect(callArgs.headers['Content-Type']).toBeUndefined()
    })

    it('should handle non-object data in transformData', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      await client.post(url, 'raw string data')

      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.data).toBe('raw string data')
    })
  })

  describe('HTTP methods with _method parameter', () => {
    it('should handle PUT request', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const data = { key: 'value' }
      await client.put(url, data)

      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.method).toBe('POST')
      expect(callArgs.data).toContain('_method=put')
      expect(callArgs.data).toContain('key=value')
    })

    it('should handle PATCH request', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const data = { key: 'value' }
      await client.patch(url, data)

      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.method).toBe('POST')
      expect(callArgs.data).toContain('_method=patch')
      expect(callArgs.data).toContain('key=value')
    })

    it('should handle DELETE request', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const data = { key: 'value' }
      await client.delete(url, data)

      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.method).toBe('POST')
      expect(callArgs.data).toContain('_method=delete')
      expect(callArgs.data).toContain('key=value')
    })

    it('should handle PUT with FormData', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const formData = new FormData()
      formData.append('key', 'value')
      formData.append = jest.fn(formData.append)

      await client.put(url, formData)

      expect(formData.append).toHaveBeenCalledWith('_method', 'put')
    })

    it('should handle PATCH with string data', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const data = 'existing=value'
      await client.patch(url, data)

      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.data).toContain('_method=patch')
      expect(callArgs.data).toContain('existing=value')
    })

    it('should handle DELETE with options', async () => {
      const client = create()
      const adapter = createMockAdapter()
      client.setAdapter(adapter)

      const data = { key: 'value' }
      const options = { headers: { 'X-Custom': 'header' } }
      await client.delete(url, data, options)

      const callArgs = adapter.mock.calls[0][1]
      expect(callArgs.headers['X-Custom']).toBe('header')
    })
  })

  describe('error handling', () => {
    it('should reject with error response', async () => {
      const client = create()
      const adapter = createMockAdapter({ status: 404, data: 'Not found' })
      client.setAdapter(adapter)

      try {
        await client.get(url)
        fail('Should have thrown an error')
      } catch (error) {
        expect(error.message).toBe('Invalid response')
        expect(error.response).toBeDefined()
        expect(error.response.status).toBe(404)
        expect(error.response.data).toBe('Not found')
      }
    })
  })

  describe('append utility', () => {
    it('should be exported', () => {
      expect(append).toBeDefined()
      expect(typeof append).toBe('function')
    })
  })
})
