import Foundation

struct Transaction: Identifiable, Codable {
    var id: UUID
    var amount: Double
    var type: TransactionType
    var category: Category
    var date: Date
    var note: String?
    
    init(id: UUID = UUID(), amount: Double, type: TransactionType, category: Category, date: Date = Date(), note: String? = nil) {
        self.id = id
        self.amount = amount
        self.type = type
        self.category = category
        self.date = date
        self.note = note
    }
}

enum TransactionType: String, Codable {
    case income
    case expense
}

enum Category: String, Codable, CaseIterable {
    case food = "food"
    case transport = "transport"
    case shopping = "shopping"
    case entertainment = "entertainment"
    case health = "health"
    case other = "other"
    
    var displayName: String {
        return "category.\(self.rawValue)".localized()
    }
    
    var icon: String {
        switch self {
        case .food: return "🍱"
        case .transport: return "🚗"
        case .shopping: return "🛍"
        case .entertainment: return "🎮"
        case .health: return "💊"
        case .other: return "📝"
        }
    }
}
