import React from 'react';
import { DynamicCRUDManager, FieldSchema } from '../../components/admin/DynamicCRUDManager';

export function ManageFAQs() {
  const schema: FieldSchema[] = [
    {
      key: 'q',
      label: 'Pertanyaan (FAQ)',
      type: 'text',
      required: true,
      placeholder: 'Masukkan pertanyaan yang sering diajukan...',
    },
    {
      key: 'a',
      label: 'Jawaban',
      type: 'textarea',
      required: true,
      placeholder: 'Masukkan penjelasan jawaban lengkap...',
    }
  ];

  return (
    <DynamicCRUDManager
      tableName="faqs"
      schema={schema}
      title="Kelola FAQ (Pertanyaan Umum)"
      createLabel="Tambah FAQ Baru"
      orderByField="created_at"
      orderAscending={true}
      resourceName="articles"
    />
  );
}
export default ManageFAQs;
