import { paginateByOffset, type ListAllQuery } from '../pagination.js';
import type { QueryParams, RequestBody, RequestOptions } from '../types.js';
import { Resource, requireUrl } from './base.js';

type ProposalListQuery = QueryParams<'ProposalsController_findAll'>;

/**
 * Pro formas: numbered at creation, never reported to the AT, no fiscal
 * effect.
 */
export class Proposals extends Resource {
  create(body: RequestBody<'ProposalsController_create'>, options?: RequestOptions) {
    return this.client.call('ProposalsController_create', { body }, options);
  }

  list(query?: ProposalListQuery, options?: RequestOptions) {
    return this.client.call('ProposalsController_findAll', { query }, options);
  }

  listAll(query: ListAllQuery<ProposalListQuery> = {}, options?: RequestOptions) {
    return paginateByOffset((page: ProposalListQuery) => this.list(page, options), query);
  }

  retrieve(id: string, options?: RequestOptions) {
    return this.client.call('ProposalsController_findOne', { path: { id } }, options);
  }

  delete(id: string, options?: RequestOptions) {
    return this.client.call('ProposalsController_delete', { path: { id } }, options);
  }

  cancel(id: string, options?: RequestOptions) {
    return this.client.call('ProposalsController_cancel', { path: { id } }, options);
  }

  pdf(id: string, query?: QueryParams<'ProposalsController_getPdf'>, options?: RequestOptions) {
    return this.client.call('ProposalsController_getPdf', { path: { id }, query }, options);
  }

  async downloadPdf(
    id: string,
    query?: QueryParams<'ProposalsController_getPdf'>,
    options?: RequestOptions,
  ): Promise<ArrayBuffer> {
    const file = await this.pdf(id, query, options);
    return this.client.download(requireUrl(file.url, id), options);
  }
}

type TransportListQuery = QueryParams<'TransportDocumentsController_findAll'>;

/** Transport documents (guias de transporte: GR, GT, GA, GC, GD). */
export class TransportDocuments extends Resource {
  /** Creates a draft. `movementStartTime` must be in the future. */
  create(body: RequestBody<'TransportDocumentsController_create'>, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_create', { body }, options);
  }

  list(query?: TransportListQuery, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_findAll', { query }, options);
  }

  listAll(query: ListAllQuery<TransportListQuery> = {}, options?: RequestOptions) {
    // The API document does not describe this response yet: items are `unknown`.
    return paginateByOffset(
      (page: TransportListQuery) => this.list(page, options) as Promise<unknown[]>,
      query,
    );
  }

  retrieve(id: string, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_findOne', { path: { id } }, options);
  }

  update(id: string, body: RequestBody<'TransportDocumentsController_update'>, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_update', { path: { id }, body }, options);
  }

  delete(id: string, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_delete', { path: { id } }, options);
  }

  /** Issues the document and reports it to the AT. **Fiscal and irreversible.** */
  issue(id: string, body: RequestBody<'TransportDocumentsController_issue'> = {}, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_issue', { path: { id }, body }, options);
  }

  /** Cancels an issued document at the AT. **Fiscal and irreversible.** */
  cancel(id: string, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_cancel', { path: { id } }, options);
  }

  pdf(id: string, query?: QueryParams<'TransportDocumentsController_getPdf'>, options?: RequestOptions) {
    return this.client.call('TransportDocumentsController_getPdf', { path: { id }, query }, options);
  }

  async downloadPdf(
    id: string,
    query?: QueryParams<'TransportDocumentsController_getPdf'>,
    options?: RequestOptions,
  ): Promise<ArrayBuffer> {
    const file = await this.pdf(id, query, options);
    return this.client.download(requireUrl(file.url, id), options);
  }
}

type WorkingDocumentListQuery = QueryParams<'WorkingDocumentsController_findAll'>;

/**
 * Working documents: table checks (CM, consulta de mesa), the bill shown to
 * the customer to check before the invoice. Created as drafts (no fiscal
 * effect); issuing numbers the document and reports it to the AT. A table
 * check is not an invoice: when the customer pays, issue the invoice with
 * `invoices.create` and `invoices.issue`.
 */
export class WorkingDocuments extends Resource {
  /** Creates a draft. Not reported to the AT until `issue`. */
  create(body: RequestBody<'WorkingDocumentsController_create'>, options?: RequestOptions) {
    return this.client.call('WorkingDocumentsController_create', { body }, options);
  }

  list(query?: WorkingDocumentListQuery, options?: RequestOptions) {
    return this.client.call('WorkingDocumentsController_findAll', { query }, options);
  }

  listAll(query: ListAllQuery<WorkingDocumentListQuery> = {}, options?: RequestOptions) {
    return paginateByOffset((page: WorkingDocumentListQuery) => this.list(page, options), query);
  }

  retrieve(id: string, options?: RequestOptions) {
    return this.client.call('WorkingDocumentsController_findOne', { path: { id } }, options);
  }

  /**
   * Issues a draft: numbers it, adds the ATCUD and QR code and reports it to
   * the AT. **Fiscal and irreversible** (with a production key).
   *
   * When the AT is not reached cleanly the API answers 502
   * (`AT_WORKING_DOCUMENT_SYNC_FAILED`): with `atOutcome` `REFUSED` the AT
   * refused it and the document is still a draft, so fix the cause
   * (`atCode`, `atMessage`) and call `issue` again; with `atOutcome`
   * `UNKNOWN`, or none, the AT may have registered it, so do not issue again
   * and contact FIZ support with the error's `requestId`. A series busy with
   * another issue answers 429 (`RESOURCE_LOCKED`): nothing was issued, call
   * `issue` again. Either retry needs a new Idempotency-Key, which every call
   * gets unless you pass your own `idempotencyKey`.
   */
  issue(id: string, options?: RequestOptions) {
    return this.client.call('WorkingDocumentsController_issue', { path: { id } }, options);
  }

  /** Cancels an issued document and reports it to the AT. **Fiscal and irreversible.** */
  cancel(id: string, options?: RequestOptions) {
    return this.client.call('WorkingDocumentsController_cancel', { path: { id } }, options);
  }

  /** Link to the document's PDF (A4). Use `downloadPdf` for the bytes. */
  pdf(id: string, query?: QueryParams<'WorkingDocumentsController_getPdf'>, options?: RequestOptions) {
    return this.client.call('WorkingDocumentsController_getPdf', { path: { id }, query }, options);
  }

  async downloadPdf(
    id: string,
    query?: QueryParams<'WorkingDocumentsController_getPdf'>,
    options?: RequestOptions,
  ): Promise<ArrayBuffer> {
    const file = await this.pdf(id, query, options);
    return this.client.download(requireUrl(file.url, id), options);
  }
}
