/* eslint-disable @typescript-eslint/no-explicit-any */
export default interface HttpResponseDataInterface {
  code: number;
  response?: boolean;
  status_code: number;
  data: any;
  messages: any;
  message?: any;
  error_code?: number;
  error_type?: string;
}
