import { isFormData, isObject, reason, append } from './utils'

describe('utils', () => {
  describe('isFormData', () => {
    it('should return true for FormData instance', () => {
      const formData = new FormData()
      expect(isFormData(formData)).toBe(true)
    })

    it('should return false for non-FormData values', () => {
      expect(isFormData({})).toBe(false)
      expect(isFormData(null)).toBe(false)
      expect(isFormData(undefined)).toBe(false)
      expect(isFormData('string')).toBe(false)
      expect(isFormData(123)).toBe(false)
    })
  })

  describe('isObject', () => {
    it('should return true for objects', () => {
      expect(isObject({})).toBe(true)
      expect(isObject({ key: 'value' })).toBe(true)
      expect(isObject([])).toBe(true)
    })

    it('should return false for null', () => {
      expect(isObject(null)).toBe(false)
    })

    it('should return false for non-objects', () => {
      expect(isObject(undefined)).toBe(false)
      expect(isObject('string')).toBe(false)
      expect(isObject(123)).toBe(false)
      expect(isObject(true)).toBe(false)
    })
  })

  describe('reason', () => {
    it('should create a TypeError with the given message', () => {
      const message = 'Something went wrong'
      const error = reason(message)
      expect(error).toBeInstanceOf(TypeError)
      expect(error.message).toBe(message)
    })

    it('should attach response to error if provided', () => {
      const message = 'Request failed'
      const response = { status: 404, data: 'Not found' }
      const error = reason(message, response)
      expect(error).toBeInstanceOf(TypeError)
      expect(error.message).toBe(message)
      expect(error.response).toBe(response)
    })

    it('should not have response property if not provided', () => {
      const message = 'Request failed'
      const error = reason(message)
      expect(error).toBeInstanceOf(TypeError)
      expect(error.message).toBe(message)
      expect(error.response).toBeUndefined()
    })
  })

  describe('append', () => {
    it('should append to FormData', () => {
      const formData = new FormData()
      formData.append = jest.fn()
      const result = append(formData, 'key', 'value')
      expect(formData.append).toHaveBeenCalledWith('key', 'value')
      expect(result).toBe(formData)
    })

    it('should append to object', () => {
      const data = { existing: 'value' }
      const result = append(data, 'key', 'newvalue')
      expect(result).toEqual({ existing: 'value', key: 'newvalue' })
      expect(result).not.toBe(data) // Should be a new object
    })

    it('should append to empty object when data is undefined', () => {
      const result = append(undefined, 'key', 'value')
      expect(result).toEqual({ key: 'value' })
    })

    it('should append to string', () => {
      const data = 'existing=value'
      const result = append(data, 'key', 'new value')
      expect(result).toBe('existing=value&key=new%20value')
    })

    it('should handle special characters when appending to string', () => {
      const data = 'foo=bar'
      const result = append(data, 'special', 'a&b=c')
      expect(result).toBe('foo=bar&special=a%26b%3Dc')
    })

    it('should append to empty string', () => {
      const data = ''
      const result = append(data, 'key', 'value')
      expect(result).toBe('&key=value')
    })

    it('should append to string when data is null', () => {
      const result = append(null, 'key', 'value')
      expect(result).toBe('null&key=value')
    })
  })
})
