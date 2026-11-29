Feature: Add a new pet to the store catalog (POST /pet)

  Scenario: Add pet with required fields
    Given a valid api_key
    And a JSON body with name and photoUrls
    When I POST /pet
    Then status is 200 or 201
    And response Content-Type is application/json

  Scenario Outline: Missing required field returns 405
    Given a JSON body missing <field>
    When I POST /pet
    Then status is 405

    Examples:
      | field     |
      | name      |
      | photoUrls |

  Scenario: Malformed JSON returns 405
    Given a malformed JSON body
    When I POST /pet
    Then status is 405

  Scenario: Missing api_key rejected
    Given no api_key header
    When I POST /pet with a valid body
    Then status is 401