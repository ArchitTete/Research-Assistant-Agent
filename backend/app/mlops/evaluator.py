from typing import Dict, Any, List


# OpenAI Token Pricing Estimates (USD per 1,000 tokens)
PRICING_TABLE = {
    "gpt-4o": {"prompt": 0.0025, "completion": 0.0100},
    "gpt-4o-mini": {"prompt": 0.00015, "completion": 0.00060},
}


class ResearchEvaluator:
    """
    Evaluator utilities for token counting, cost calculation, and output quality verification.
    """

    @staticmethod
    def calculate_token_costs(prompt_tokens: int, completion_tokens: int, model_name: str = "gpt-4o") -> float:
        """
        Calculate total estimated cost in USD based on model pricing tables.
        """
        model_key = model_name if model_name in PRICING_TABLE else "gpt-4o"
        prompt_cost = (prompt_tokens / 1000.0) * PRICING_TABLE[model_key]["prompt"]
        completion_cost = (completion_tokens / 1000.0) * PRICING_TABLE[model_key]["completion"]
        return round(prompt_cost + completion_cost, 6)

    @staticmethod
    def inspect_report_quality(report_text: str, sources_count: int) -> Dict[str, Any]:
        """
        Rule-based sanity metric inspector as a backup or complementary evaluation signal.
        """
        length = len(report_text)
        has_summary = "Executive Summary" in report_text or "Executive summary" in report_text
        has_references = "References" in report_text or "Citations" in report_text
        has_markdown_headings = "#" in report_text

        # Basic score calculation
        score = 0.4
        if length > 1200:
            score += 0.2
        if has_summary:
            score += 0.15
        if has_references or sources_count > 0:
            score += 0.15
        if has_markdown_headings:
            score += 0.1

        score = min(1.0, score)

        return {
            "is_approved": score >= 0.75,
            "score": round(score, 2),
            "word_count": len(report_text.split()),
            "character_count": length,
            "has_summary": has_summary,
            "has_references": has_references,
            "sources_count": sources_count
        }


evaluator_tool = ResearchEvaluator()
