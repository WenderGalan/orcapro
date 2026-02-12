import { jsPDF } from 'jspdf'
import { formatCurrency, formatDate } from '../utils/formatters'

const defaultCompanyInfo = {
  name: import.meta.env.VITE_COMPANY_NAME || 'OrçaPro Serviços',
  email: import.meta.env.VITE_COMPANY_EMAIL || 'contato@orcapro.com',
  phone: import.meta.env.VITE_COMPANY_PHONE || '(11) 99999-9999'
}

const drawHeader = (doc, company) => {
  doc.setFontSize(20)
  doc.setTextColor(30, 41, 59)
  doc.text('Orçamento', 20, 20)

  doc.setFontSize(10)
  doc.setTextColor(71, 85, 105)
  doc.text(company.name, 20, 28)
  doc.text(`E-mail: ${company.email}`, 20, 34)
  doc.text(`Telefone: ${company.phone}`, 20, 40)
}

const drawClientInfo = (doc, cliente, orcamento, startY) => {
  doc.setFontSize(12)
  doc.setTextColor(30, 41, 59)
  doc.text('Dados do Cliente', 20, startY)

  doc.setFontSize(10)
  doc.setTextColor(71, 85, 105)
  doc.text(`Nome: ${cliente.nome || cliente.razaoSocial || ''}`, 20, startY + 8)
  doc.text(`CPF/CNPJ: ${cliente.cpf_cnpj || ''}`, 20, startY + 14)
  doc.text(`Telefone: ${cliente.telefone || ''}`, 20, startY + 20)

  doc.setTextColor(30, 41, 59)
  doc.text('Resumo do Orçamento', 120, startY)

  doc.setFontSize(10)
  doc.setTextColor(71, 85, 105)
  doc.text(`Número: ${orcamento.numero}`, 120, startY + 8)
  doc.text(`Data: ${formatDate(orcamento.createdAt?.toDate?.() || new Date())}`, 120, startY + 14)
  doc.text(`Status: ${orcamento.status}`, 120, startY + 20)
}

const drawItemsTable = (doc, itens, startY) => {
  const headers = ['Descrição', 'Qtd', 'Valor Unitário', 'Total']
  const columnWidths = [90, 20, 35, 35]

  doc.setFillColor(99, 102, 241)
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(10)

  let x = 20
  headers.forEach((header, index) => {
    doc.rect(x, startY, columnWidths[index], 10, 'F')
    doc.text(header, x + 2, startY + 7)
    x += columnWidths[index]
  })

  let currentY = startY + 12

  itens.forEach((item) => {
    doc.setTextColor(30, 41, 59)
    doc.rect(20, currentY - 6, columnWidths.reduce((a, b) => a + b, 0), 12)
    doc.text(item.descricao || '-', 22, currentY)
    doc.text(String(item.quantidade || 0), 112, currentY)
    doc.text(formatCurrency(item.valorUnitario || 0), 132, currentY)
    doc.text(formatCurrency(item.valorTotal || 0), 167, currentY)
    currentY += 14
  })

  return currentY
}

const drawTotals = (doc, valorTotal, observacoes, startY) => {
  doc.setFontSize(12)
  doc.setTextColor(30, 41, 59)
  doc.text('Total Geral', 20, startY)

  doc.setFontSize(16)
  doc.setTextColor(79, 70, 229)
  doc.text(formatCurrency(valorTotal || 0), 20, startY + 10)

  if (observacoes) {
    doc.setFontSize(11)
    doc.setTextColor(30, 41, 59)
    doc.text('Observações', 20, startY + 25)
    doc.setFontSize(10)
    doc.setTextColor(71, 85, 105)
    doc.text(doc.splitTextToSize(observacoes, 170), 20, startY + 33)
  }
}

export const createOrcamentoPdf = (orcamento, cliente, companyInfo = defaultCompanyInfo) => {
  const doc = new jsPDF()
  const itens = orcamento.itens || []

  drawHeader(doc, companyInfo)
  drawClientInfo(doc, cliente, orcamento, 55)
  const tableEnd = drawItemsTable(doc, itens, 90)
  drawTotals(doc, orcamento.valorTotal, orcamento.observacoes, tableEnd + 10)

  return doc
}

export const downloadOrcamentoPdf = (orcamento, cliente, options = {}) => {
  const doc = createOrcamentoPdf(orcamento, cliente, options.companyInfo)
  doc.save(`orcamento-${orcamento.numero}.pdf`)
}

export const openOrcamentoPdf = (orcamento, cliente, options = {}) => {
  const doc = createOrcamentoPdf(orcamento, cliente, options.companyInfo)
  doc.output('dataurlnewwindow')
}

