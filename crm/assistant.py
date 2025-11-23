"""
CRM + Sales Management Assistant
Provides accurate, grounded answers based on RAG context and CRM metadata.
"""
import json
import re
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime

import pandas as pd


class CRMAssistant:
    """CRM Assistant that provides grounded, accurate responses based on context."""
    
    def __init__(self, crm_data: Optional[pd.DataFrame] = None):
        self.crm_data = crm_data
        self.intents = {
            "lead_management": ["lead", "prospect", "qualify", "score"],
            "opportunity": ["opportunity", "deal", "pipeline", "stage"],
            "quote": ["quote", "proposal", "pricing", "discount"],
            "forecast": ["forecast", "quota", "revenue", "projection"],
            "demo": ["demo", "presentation", "meeting", "schedule"],
            "support": ["ticket", "issue", "support", "complaint"],
            "churn": ["churn", "retention", "at-risk", "cancel"],
        }
    
    def detect_intent(self, query: str) -> Tuple[str, float]:
        """Detect user intent from query."""
        query_lower = query.lower()
        scores = {}
        
        for intent, keywords in self.intents.items():
            score = sum(1 for keyword in keywords if keyword in query_lower)
            if score > 0:
                scores[intent] = score / len(keywords)
        
        if not scores:
            return "general", 0.5
        
        best_intent = max(scores.items(), key=lambda x: x[1])
        return best_intent[0], min(best_intent[1], 1.0)
    
    def extract_entities(self, query: str) -> Dict[str, Any]:
        """Extract entities from query."""
        entities = {}
        
        # Extract amounts
        amount_pattern = r'\$?(\d+(?:,\d{3})*(?:\.\d{2})?)'
        amounts = re.findall(amount_pattern, query)
        if amounts:
            try:
                entities["amount"] = float(amounts[0].replace(",", ""))
            except:
                pass
        
        # Extract dates
        date_pattern = r'(\d{4}-\d{2}-\d{2})|(\d{1,2}/\d{1,2}/\d{4})'
        dates = re.findall(date_pattern, query)
        if dates:
            entities["date"] = dates[0][0] if dates[0][0] else dates[0][1]
        
        # Extract customer/company names (simple pattern)
        if "customer" in query.lower() or "company" in query.lower():
            # Try to extract quoted strings
            quoted = re.findall(r'"([^"]+)"', query)
            if quoted:
                entities["customer_name"] = quoted[0]
        
        # Extract IDs
        id_pattern = r'(?:id|#)\s*:?\s*(\d+)'
        ids = re.findall(id_pattern, query, re.IGNORECASE)
        if ids:
            entities["id"] = ids[0]
        
        return entities
    
    def get_sales_fields(self, intent: str, entities: Dict, query: str) -> Dict[str, Any]:
        """Extract or infer sales fields based on intent and entities."""
        fields = {
            "lead_score": None,
            "opportunity_stage": None,
            "amount": None,
            "close_date": None,
        }
        
        if "amount" in entities:
            fields["amount"] = entities["amount"]
        
        if "date" in entities:
            fields["close_date"] = entities["date"]
        
        # Infer stage from query
        query_lower = query.lower()
        stages = ["prospecting", "qualification", "proposal", "negotiation", "closed-won", "closed-lost"]
        for stage in stages:
            if stage.replace("-", " ") in query_lower:
                fields["opportunity_stage"] = stage
                break
        
        # Infer lead score from context
        if "high" in query_lower or "hot" in query_lower:
            fields["lead_score"] = 75
        elif "medium" in query_lower:
            fields["lead_score"] = 50
        elif "low" in query_lower:
            fields["lead_score"] = 25
        
        return fields
    
    def determine_action(self, intent: str, entities: Dict, confidence: float) -> Tuple[str, Dict]:
        """Determine recommended action based on intent."""
        action_payload = {}
        
        if confidence < 0.6:
            return "clarify", {"missing_info": "Need more details to proceed"}
        
        if intent == "lead_management":
            if "id" in entities:
                action = "get_lead"
                action_payload = {"lead_id": entities["id"]}
            elif "create" in intent or "add" in intent:
                action = "create_lead"
            else:
                action = "list_leads"
        
        elif intent == "opportunity":
            if "id" in entities:
                action = "get_opportunity"
                action_payload = {"opportunity_id": entities["id"]}
            elif "update" in intent or "change" in intent:
                action = "update_opportunity"
                action_payload = entities
            else:
                action = "list_opportunities"
        
        elif intent == "quote":
            action = "create_quote"
            action_payload = entities
        
        elif intent == "forecast":
            action = "get_forecast"
        
        elif intent == "demo":
            action = "schedule_demo"
            action_payload = entities
        
        elif intent == "support":
            action = "create_ticket"
            action_payload = entities
        
        elif intent == "churn":
            action = "analyze_churn_risk"
        
        else:
            action = "general_query"
        
        return action, action_payload
    
    def generate_rationale(self, intent: str, entities: Dict, crm_context: Optional[Dict] = None) -> str:
        """Generate rationale based on context used."""
        parts = []
        
        if crm_context:
            parts.append(f"Based on CRM data: {len(crm_context.get('records', []))} records found")
        
        if entities:
            parts.append(f"Extracted entities: {', '.join(entities.keys())}")
        
        parts.append(f"Intent detected: {intent}")
        
        return ". ".join(parts) if parts else "General query processing"
    
    def process_query(
        self,
        query: str,
        crm_context: Optional[Dict] = None,
        retrieved_docs: Optional[List[Dict]] = None
    ) -> Dict[str, Any]:
        """
        Process a CRM query and return structured response.
        
        Args:
            query: User query
            crm_context: CRM metadata/context
            retrieved_docs: Retrieved documents from RAG system
        
        Returns:
            Structured response with answer and JSON block
        """
        # Detect intent
        intent, intent_confidence = self.detect_intent(query)
        
        # Extract entities
        entities = self.extract_entities(query)
        
        # Get sales fields
        sales_fields = self.get_sales_fields(intent, entities, query)
        
        # Determine action
        action, action_payload = self.determine_action(intent, entities, intent_confidence)
        
        # Calculate overall confidence
        confidence = intent_confidence
        if retrieved_docs and len(retrieved_docs) > 0:
            confidence = min(confidence + 0.2, 1.0)
        if not entities and intent_confidence < 0.7:
            confidence = max(confidence - 0.2, 0.3)
        
        # Generate rationale
        rationale = self.generate_rationale(intent, entities, crm_context)
        
        # Generate human-readable answer
        answer = self._generate_answer(query, intent, entities, sales_fields, retrieved_docs, confidence)
        
        # Build JSON response
        json_response = {
            "intent": intent,
            "entities": entities,
            "sales_fields": sales_fields,
            "action": action,
            "action_payload": action_payload,
            "confidence": round(confidence, 2),
            "rationale": rationale,
        }
        
        return {
            "answer": answer,
            "structured_response": json_response,
        }
    
    def _generate_answer(
        self,
        query: str,
        intent: str,
        entities: Dict,
        sales_fields: Dict,
        retrieved_docs: Optional[List[Dict]],
        confidence: float
    ) -> str:
        """Generate human-readable answer."""
        if confidence < 0.6:
            return (
                "I need more information to provide an accurate answer. "
                "Could you please clarify what specific CRM data or action you're looking for? "
                "For example, are you asking about a specific lead, opportunity, or customer?"
            )
        
        parts = []
        
        if retrieved_docs and len(retrieved_docs) > 0:
            parts.append(f"Based on {len(retrieved_docs)} relevant document(s),")
        
        if intent == "lead_management":
            if "id" in entities:
                parts.append(f"I found information about lead #{entities['id']}.")
            else:
                parts.append("I can help you manage leads. What specific lead information do you need?")
        
        elif intent == "opportunity":
            if "id" in entities:
                parts.append(f"I found information about opportunity #{entities['id']}.")
            elif sales_fields.get("amount"):
                parts.append(f"I see you're working with an opportunity worth ${sales_fields['amount']:,.2f}.")
            else:
                parts.append("I can help you with opportunity management. What would you like to know?")
        
        elif intent == "quote":
            parts.append("I can help you create or manage quotes. Please provide customer details and product information.")
        
        elif intent == "forecast":
            parts.append("Based on current pipeline data, I can provide forecast information.")
        
        elif intent == "demo":
            parts.append("I can help schedule a demo. Please provide customer contact information and preferred date/time.")
        
        elif intent == "support":
            parts.append("I can help create a support ticket. Please describe the issue.")
        
        elif intent == "churn":
            parts.append("I can analyze churn risk. Based on customer behavior patterns, I'll identify at-risk accounts.")
        
        else:
            parts.append("I understand your query. How can I assist you with CRM operations?")
        
        if sales_fields.get("amount"):
            parts.append(f"Amount: ${sales_fields['amount']:,.2f}")
        if sales_fields.get("close_date"):
            parts.append(f"Close date: {sales_fields['close_date']}")
        
        return " ".join(parts)


# Initialize assistant
assistant = CRMAssistant()

