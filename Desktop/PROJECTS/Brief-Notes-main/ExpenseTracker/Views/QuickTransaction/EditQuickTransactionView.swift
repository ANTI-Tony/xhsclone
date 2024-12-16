import SwiftUI

struct EditQuickTransactionView: View {
    @Environment(\.dismiss) var dismiss
    @EnvironmentObject var quickTransactionStore: QuickTransactionStore
    
    @State private var title: String
    @State private var amount: String
    @State private var category: Category
    @State private var type: TransactionType
    @State private var note: String
    
    let quickTransaction: QuickTransaction?
    
    init(quickTransaction: QuickTransaction? = nil) {
        self.quickTransaction = quickTransaction
        _title = State(initialValue: quickTransaction?.title ?? "")
        _amount = State(initialValue: quickTransaction?.amount.description ?? "")
        _category = State(initialValue: quickTransaction?.category ?? .other)
        _type = State(initialValue: quickTransaction?.type ?? .expense)
        _note = State(initialValue: quickTransaction?.note ?? "")
    }
    
    var body: some View {
       NavigationStack {
           Form {
               Section(header: Text("quick.basic.info".localized())) {
                   TextField("quick.title.input".localized(), text: $title)
                   TextField("quick.amount.input".localized(), text: $amount)
                       .keyboardType(.decimalPad)
                   
                   Picker("transaction.type".localized(), selection: $type) {
                       Text("transaction.expense".localized()).tag(TransactionType.expense)
                       Text("transaction.income".localized()).tag(TransactionType.income)
                   }
                   
                   Picker("transaction.category".localized(), selection: $category) {
                       ForEach(Category.allCases, id: \.self) { category in
                           Text("\(category.icon) \(category.displayName)").tag(category)
                       }
                   }
               }
               
               Section(header: Text("transaction.note".localized())) {
                   TextField("transaction.note.optional".localized(), text: $note)
               }
           }
           .navigationTitle(quickTransaction == nil ?
               "quick.new.title".localized() :
               "quick.edit.title".localized())
           .navigationBarItems(
               leading: Button("action.cancel".localized()) { dismiss() },
               trailing: Button("action.save".localized()) { saveQuickTransaction() }
           )
       }
    }
    
    private func saveQuickTransaction() {
        guard let amountValue = Double(amount) else { return }
        
        let newQuickTransaction = QuickTransaction(
            id: quickTransaction?.id ?? UUID(),
            title: title,
            amount: amountValue,
            category: category,
            type: type,
            note: note.isEmpty ? nil : note
        )
        
        if quickTransaction != nil {
            quickTransactionStore.updateQuickTransaction(newQuickTransaction)
        } else {
            quickTransactionStore.addQuickTransaction(newQuickTransaction)
        }
        
        dismiss()
    }
}
