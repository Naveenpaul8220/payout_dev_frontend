sap.ui.define(
  [
    "sap/ui/core/mvc/Controller",
    "sap/m/Button",
    "sap/m/library",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageBox",
    "sap/ui/core/Fragment",
    "payoutdev/model/formatter",
  ],
  function (
    Controller,
    Button,
    mobileLibrary,
    JSONModel,
    MessageToast,
    BusyIndicator,
    MessageBox,
    Fragment,
    formatter
  ) {
    "use strict";
 
    return Controller.extend("payoutdev.controller.workflow_node", {
      onInit: function () {
        this.globalModel = this.getOwnerComponent().getModel("globalModel");
 
        this.oGlobalWFModel = this.getOwnerComponent().getModel("oGlobalWFModel");
 
        // Set the URL from the global model
        this.URL = this.globalModel.URL;
 
        var router =
          sap.ui.core.UIComponent.getRouterFor(this).getRoute(
            "Routeworkflow_node"
          );
        router.attachMatched(this.onObjectMatched, this);
        this.onLoadUsers()
      },
 
      onObjectMatched() {
        this.wfid = this.getOwnerComponent()
          .getModel("oGlobalWFModel")
          .getProperty("/selectedWorkflowId");
        this.getWFNo();
        this.getWFTypes();
 
        // this.wfid = this.getOwnerComponent()
        //   .getModel("oGlobalWFModel")
        //   .getProperty("/selectedWorkflowId");
 
 
        if (this.wfid) {
          this.byId("Updatebutton").setVisible(true);
          this.byId("Savebutton").setVisible(false);
        } else {
          this.byId("Updatebutton").setVisible(false);
          this.byId("Savebutton").setVisible(true);
        }
        // this.wfid ?  : ;
        
      },
      onAfterRendering() {
        this.getView().byId("name").setValue("");
        this.getView().byId("desc").setValue("");
        this.getView().byId("selectTypeID").setSelectedKey("");
      },
 
      getWFTypes: function () {
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: this.URL + "/get_wf_types",
          success: function (data) {
            that.getOwnerComponent().getModel("oGlobalWFModel").setProperty("/getWFTypes", data.data);
            that.getOwnerComponent().getModel("oGlobalWFModel").refresh(true);
            that.getOwnerComponent().getModel("oGlobalWFModel").setSizeLimit(500);
            BusyIndicator.hide();
          },
          error: function (error) {
            BusyIndicator.hide();
            MessageBox.error(
              "Failed to fetch workflow data. " + error.responseText
            );
          },
        });
      },
 
      getWFNo: function () {
        if (this.wfid != undefined) {
          this.addWFDefault();
          this.getWF();
        } else {
          let that = this;
          that.addWFDefault();
          that.getView().byId("name").setEnabled(true);
          that.getView().byId("desc").setEnabled(true);
          that.getView().byId("selectTypeID").setEnabled(true);
        }
      },
 
      addWFDefault() {
        var oData = {
          nodes: [
            {
              id: "node0",
              label: "Start",
              type: "Standard",
              shape: "Circle",
              status: "Success",
              icon: "sap-icon://begin",
            },
          ],
          lines: [],
          stages: [{ id: "None", name: "None" }],
        };
        var oModel = new JSONModel(oData);
        this.getView().setModel(oModel, "oModel");
 
        let oToolbar = this.getView().byId("graph").getToolbar();
        var ButtonType = mobileLibrary.ButtonType;
 
        if (!sap.ui.getCore().byId("stopButton")) {
          oToolbar.insertContent(
            new Button("stopButton", {
              type: ButtonType.Transparent,
              icon: "sap-icon://stop",
              press: this.onPressStop.bind(this),
            })
          );
        }
 
        if (!sap.ui.getCore().byId("emailButton")) {
          oToolbar.insertContent(
            new Button("emailButton", {
              type: ButtonType.Transparent,
              icon: "sap-icon://email",
              press: this.onMailPress.bind(this),
            })
          );
        }
 
        if (!sap.ui.getCore().byId("dimensionButton")) {
          oToolbar.insertContent(
            new Button("dimensionButton", {
              type: ButtonType.Transparent,
              icon: "sap-icon://dimension",
              press: this.onPressStage.bind(this),
            })
          );
        }
 
        if (!sap.ui.getCore().byId("beginButton")) {
          oToolbar.insertContent(
            new Button("beginButton", {
              type: ButtonType.Transparent,
              enabled: false,
              icon: "sap-icon://begin",
            })
          );
        }
 
        if (this.wfid == undefined) {
          sap.ui.getCore().byId("stopButton").setEnabled(true);
          sap.ui.getCore().byId("emailButton").setEnabled(true);
          sap.ui.getCore().byId("dimensionButton").setEnabled(true);
          sap.ui.getCore().byId("beginButton").setEnabled(false);
        } else {
          sap.ui.getCore().byId("stopButton").setEnabled(false);
          sap.ui.getCore().byId("emailButton").setEnabled(false);
          sap.ui.getCore().byId("dimensionButton").setEnabled(false);
          sap.ui.getCore().byId("beginButton").setEnabled(false);
        }
      },
 
      getWF() {
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: this.URL + "/get_wf?wf_id=" + this.wfid,
          success: function (data) {
            that.workflow_type = data.workflow_type;
 
            that.getView().byId("name").setValue(data.name);
            that.getView().byId("desc").setValue(data.description);
            that.getView().byId("selectTypeID").setSelectedKey(data.workflow_type);
            that.getView().byId("name").setEnabled(false);
            that.getView().byId("desc").setEnabled(false);
            that.getView().byId("selectTypeID").setEnabled(false);
            // that.getView().byId("selectTypeID").setSelectedText(data.wf_type);
            BusyIndicator.hide();
            var workflowData = data;
            var oModel = that.getView().getModel("oModel");
            var wf = oModel.setProperty("/wf", data);
            var aNodes = oModel.setProperty("/nodes", workflowData.nodes);
            var alines = oModel.setProperty("/lines", workflowData.lines);
 
            that.oGlobalWFModel.setProperty("/wf_type", data.workflow_type);
          },
          error: function (error) {
            BusyIndicator.hide();
            MessageBox.error(
              "Failed to fetch workflow data. " + error.responseText
            );
          },
        });
      },
 
      onPressCancel: function () {
        this.getOwnerComponent()
          .getModel("oGlobalWFModel")
          .setProperty("/selectedWorkflowId", undefined);
        this.getView()
          .getModel("layoutMod")
          .setProperty("/layout", "OneColumn");
        this.getOwnerComponent().getRouter().navTo("Routeworkflow_builder");
      },
 
      onPressStop: function () {
        this._action = "stop";
        // this.getView().byId("laneDialog").setTitle("Stop");
        this._openDialogWithStages();
      },
 
      onRhombusPress: function () {
        this._action = "rhombusShape";
        this._openDialogWithStages();
      },
 
      onMailPress: function () {
        this._action = "mailShape";
        // this.getView().byId("laneDialog").setTitle("Enter the Mail");
        this._openDialogWithStages();
      },
 
      onPressStage: function () {
        this._action = "stage";
        // this.getView().byId("laneDialog").setTitle("Enter the stage");
        this._openDialogWithStages();
      },
 
      _openDialogWithStages: function () {
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
 
        // Add an empty option at the start of the nodes array
        var aNodeIds = [{ id: "empty", label: "" }].concat(
          aNodes.map(function (node) {
            return { id: node.id, name: node.label };
          })
        );
 
        oModel.setProperty("/stages", aNodeIds);
        this._getDialog().open();
      },
 
      _getDialog: function () {
        if (!this._oDialog) {
          this._oDialog = this.byId("laneDialog");
        }
        return this._oDialog;
      },
 
      // onDialogOk: function () {
      //   var oInput = this.byId("laneNameInput");
      //   var sName = oInput.getValue().trim();
      //   var sSelectedParent = this.byId("parentSelect").getSelectedKey();
      //   // var sSelectedChild = this.byId("childSelect").getSelectedKey();
      //   var sSelectedChild = "empty";
      //   if (this._action === "stage") {
      //     sap.ui.getCore().byId("dimensionButton").setEnabled(false);
      //   } else if (this._action === "mailShape") {
      //     sap.ui.getCore().byId("emailButton").setEnabled(false);
      //   } else if (this._action === "stop") {
      //     sap.ui.getCore().byId("stopButton").setEnabled(false);
      //   }
 
      //   if (!sName) {
      //     oInput.setValueState("Error");
      //     MessageToast.show("Name is required");
      //     return;
      //   }
 
      //   var oModel = this.getView().getModel("oModel");
      //   var aNodes = oModel.getProperty("/nodes");
      //   var aLines = oModel.getProperty("/lines");
 
      //   var newNode = {
      //     id: "",
      //     label: sName,
      //     type: "",
      //     shape: "",
      //   };
 
      //   // Define node based on action type
      //   if (this._action === "node") {
      //     newNode.id = "node" + aNodes.length.toString();
      //     newNode.type = "Standard";
      //     newNode.shape = "Circle";
      //     newNode.status = "Success";
      //     newNode.icon = "sap-icon://begin";
      //   } else if (this._action === "stage") {
      //     newNode.id = "custom" + aNodes.length.toString();
      //     newNode.type = "Custom";
      //     newNode.shape = "Box";
      //     newNode.status = "Success";
      //     newNode.icon = "sap-icon://dimension";
      //   } else if (this._action === "mailShape") {
      //     newNode.id = "mail" + aNodes.length.toString();
      //     newNode.type = "Mail";
      //     newNode.shape = "Box";
      //     newNode.status = "Warning";
      //     newNode.icon = "sap-icon://email";
      //   } else if (this._action === "rhombusShape") {
      //     newNode.id = "rhombus" + aNodes.length.toString();
      //     newNode.type = "Rhombus";
      //     newNode.shape = "Box";
      //     newNode.status = "Warning";
      //     newNode.icon = "sap-icon://status-inactive";
      //   } else if (this._action === "stop") {
      //     newNode.id = "stop" + aNodes.length.toString();
      //     newNode.type = "stop";
      //     newNode.shape = "Circle";
      //     newNode.status = "Error";
      //     newNode.icon = "sap-icon://stop";
      //   }
 
      //   // Add the new node
      //   aNodes.push(newNode);
      //   oModel.setProperty("/nodes", aNodes);
 
      //   // Add the new line only if there are other nodes present
      //   if (aNodes.length > 1) {
      //     aLines.push({
      //       from: sSelectedParent,
      //       to: newNode.id,
      //     });
 
      //     // Handle child node only if a valid child node is selected (not "empty")
      //     if (sSelectedChild && sSelectedChild !== "empty") {
      //       aLines.push({
      //         from: newNode.id,
      //         to: sSelectedChild,
      //       });
 
      //       // Remove the existing line between parent and child, if any
      //       aLines = aLines.filter(function (line) {
      //         return !(
      //           line.from === sSelectedParent && line.to === sSelectedChild
      //         );
      //       });
      //     }
      //   }
 
      //   oModel.setProperty("/lines", aLines);
 
      //   oInput.setValueState("None");
      //   oInput.setValue("");
      //   this._getDialog().close();
      // },
      onDialogOk: function () {
        var oInput = this.byId("laneNameInput");
        var sName = oInput.getValue().trim();
        var sSelectedParent = this.byId("parentSelect").getSelectedKey(); // The current parent node label
        var sSelectedChild = "empty"; // Defaulting child selection
 
        // Disable toolbar buttons based on the action type
        if (this._action === "stage") {
          sap.ui.getCore().byId("dimensionButton").setEnabled(false);
        } else if (this._action === "mailShape") {
          sap.ui.getCore().byId("emailButton").setEnabled(false);
        } else if (this._action === "stop") {
          sap.ui.getCore().byId("stopButton").setEnabled(false);
        }
 
        // Validate input name
        if (!sName) {
          oInput.setValueState("Error");
          MessageToast.show("Name is required");
          return;
        }
 
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
        var aLines = oModel.getProperty("/lines");
 
        // Define the new node based on the action type
        var newNode = {
          id: "",
          label: sName,
          type: "",
          shape: "",
          status: "",
          icon: "",
        };
 
        switch (this._action) {
          case "node":
            newNode.id = "node" + aNodes.length;
            newNode.type = "Standard";
            newNode.shape = "Circle";
            newNode.status = "Success";
            newNode.icon = "sap-icon://begin";
            break;
          case "stage":
            newNode.id = "custom" + aNodes.length;
            newNode.type = "Custom";
            newNode.shape = "Box";
            newNode.status = "Success";
            newNode.icon = "sap-icon://dimension";
            break;
          case "mailShape":
            newNode.id = "mail" + aNodes.length;
            newNode.type = "Mail";
            newNode.shape = "Box";
            newNode.status = "Warning";
            newNode.icon = "sap-icon://email";
            break;
          case "rhombusShape":
            newNode.id = "rhombus" + aNodes.length;
            newNode.type = "Rhombus";
            newNode.shape = "Box";
            newNode.status = "Warning";
            newNode.icon = "sap-icon://status-inactive";
            break;
          case "stop":
            newNode.id = "stop" + aNodes.length;
            newNode.type = "stop";
            newNode.shape = "Circle";
            newNode.status = "Error";
            newNode.icon = "sap-icon://stop";
            break;
        }
 
        // Add the new node to the nodes array
        aNodes.push(newNode);
        oModel.setProperty("/nodes", aNodes);
 
        // Update parent node label to the latest created node's label
        this.byId("parentSelect").setSelectedKey(newNode.id); // Set the parent node to the newly created node
 
        // Add lines if more than one node exists
        if (aNodes.length > 1) {
          aLines.push({
            from: sSelectedParent,
            to: newNode.id,
          });
 
          // Handle child node if selected
          if (sSelectedChild && sSelectedChild !== "empty") {
            aLines.push({
              from: newNode.id,
              to: sSelectedChild,
            });
 
            // Remove the existing line between parent and child if it exists
            aLines = aLines.filter(function (line) {
              return !(line.from === sSelectedParent && line.to === sSelectedChild);
            });
          }
        }
 
        oModel.setProperty("/lines", aLines);
 
        // Reset input states
        oInput.setValueState("None");
        oInput.setValue("");
        this._getDialog().close();
      },
 
      onDialogCancel: function () {
        var oInput = this.byId("laneNameInput");
        oInput.setValueState("None");
        oInput.setValue("");
        this._getDialog().close();
      },
 
      onListItemPress: function (oEvent) {
 
        this.wfid = this.getOwnerComponent().getModel("oGlobalWFModel").getProperty("/selectedWorkflowId");
        if (oEvent.getSource().getIcon() == "sap-icon://dimension") {
          if (this.wfid == undefined) {
            MessageToast.show("Please save the workflow to proceed further!!")
          }
 
 
          else {
            this.getView().getModel("layoutMod").setProperty("/layout", "TwoColumnsMidExpanded");
            this.getOwnerComponent().getRouter().navTo("Routeworkflow_stageconfigure");
          }
 
        } else if (oEvent.getSource().getIcon() == "sap-icon://email") {
          if (this.wfid == undefined) {
            MessageToast.show("Please save the workflow to proceed further!!")
          } else if (this.workflow_type == "Job Scheduler Logs") {
            var oView = this.getView();
            var that = this;
            if (!that.pErrorLogPopover) {
              // Load the fragment for importing data
              that.pErrorLogPopover = Fragment.load({
                id: oView.getId(),
                name: "payoutdev.fragments.Mailconfig",
                controller: that
              }).then(function (oDialog) {
                that.getWFStage();
                oView.addDependent(oDialog);
                return oDialog;
              });
 
            }
            // Open the dialog fragment    BusyIndicator.show()
            that.pErrorLogPopover.then(function (oDialog) {
              oDialog.open();
              that.getView().byId("Savebuttonapprovers").setEnabled(false)
             
            });
            BusyIndicator.hide()
          } else {
            this.getView().getModel("layoutMod").setProperty("/layout", "TwoColumnsMidExpanded");
            this.getOwnerComponent().getRouter().navTo("Routeworkflow_mailconfig");
          }
 
        }
        this.getWFStage()
      },
      onSelectedApprovers: function () {
        var oTable = this.byId("idProcessTablePayoutApproves");
        // var aSelectedIndices = oTable.getSelectedIndices();
 
        // var aEmails = aSelectedIndices.map(function(iIndex) {
        //     var oData = oTable.getContextByIndex(iIndex).getObject();
        //     return { [oData.email]: oData.email };
        // });
        var approvers = oTable.getSelectedIndices().map(function (index) {
          var context = oTable.getContextByIndex(index); // Get the binding context
          var name = context.getProperty("name"); // Retrieve the name
          var email = context.getProperty("email")
 
          return {
            name: name,
            mail: email,
            role: "",
          };
        });
        if (approvers.length === 0) {
          MessageBox.warning("Please Select the Approvers");
        }
        else {
          //var toMail = aEmails
          var totalApprovers = approvers.length;
          var wfId = this.wfid
          var oData = {
            wf_id: wfId,
            name: "",
            description: "",
            approvers: approvers,
            flow_config: "",
            users: "",
            tot_approvers: totalApprovers,
            priority: "",
            created_by: this.globalModel.userinfoo,
            created_at: new Date().toISOString(),
          };
          this.saveWfStage(oData);
 
 
        }
 
      },
 
      saveWfStage: function (data) {
        var that = this;
        BusyIndicator.show();
   
        jQuery.ajax({
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          data: JSON.stringify(data),
          contentType: "application/json",
          url: this.URL + "/wf_insert_stage",
          dataType: "json",
          async: true,
          success: function (data) {
            BusyIndicator.hide();
            MessageBox.success(data.message);
            // that.getView().byId("stageName").setValue("");
            // that.getView().byId("stageDesc").setValue("");
            // that.handleClose();
           //that.getView().byId("Savebuttonapprovers").setEnabled(false)
           that.getWFStage()
           var oSplitapp= that.getView().byId("splitApp")
           oSplitapp.setVisible(false)
           
           that.getView().byId("Savebuttonapprovers").setEnabled(false)
         
          },
          error: function (error) {
            MessageBox.error(error.responseText);
            BusyIndicator.hide();
          },
         
        });
     
      },
      onListItemPressApprovers: function () {
       
        var oTable = this.byId("idProcessTablePayoutApproves");
 
        // Get all selected indices (row indexes)
        var aSelectedIndices = oTable.getSelectedIndices();
   
        // Ensure selected indices are valid
        if (!aSelectedIndices || aSelectedIndices.length === 0) {
            console.log("No rows selected.");
            return;
        }
   
        // Map the selected indices to create an array of approvers
        var aSelectedApprovers = aSelectedIndices.map(function (iIndex) {
            // Get the context by index
            var oContext = oTable.getContextByIndex(iIndex);
            if (oContext) {
                var oDataUpdate = oContext.getObject(); // Get the row data
                return {
                    name: oDataUpdate.name || "",
                    mail: oDataUpdate.emailmail || "",
                    role: oDataUpdate.role || ""  
                };
            }
            return null;
        }).filter(Boolean); // Remove null entries
      },
      handleUpdate: function (oData) {
        this.wfUpdateAppMail(oData)
 
      },
      onDeletePress: function (oEvent) {
        // Get the button that was pressed
        var oButton = oEvent.getSource();
        // Get the item (row) that contains the button
        var oItem = oButton.getParent();
        // Get the binding context of the item
        var oContext = oItem.getBindingContext("oGlobalWFModel");
        var UpdateapproversButton=this.getView().byId("updateapprovers")
        UpdateapproversButton.setEnabled(true);
        this.getView().byId("Savebuttonapprovers").setEnabled(false)
        if (oContext) {
     
          var sPath = oContext.getPath();
     
          var aPathParts = sPath.split("/");
          var iIndex = parseInt(aPathParts[aPathParts.length - 1], 10);
 
          var oModel = this.getView().getModel("oGlobalWFModel");
          oModel.refresh()
          var aData = oModel.getProperty("/approversemail");
 
   
          if (iIndex >= 0 && iIndex < aData.length) {
            aData.splice(iIndex, 1);
           
            oModel.setProperty("/approversemail", aData);
          }
        }
     
      },
      wfUpdateAppMail: function (oData) {
   
        var that = this;
        var wfId = this.wfid
        var oTable = this.byId("tableApprovers");
        var oModel = oTable.getModel("oGlobalWFModel");                  
  var sPath = oTable.getBinding("items").getPath();
  var aItems = oModel.getProperty(sPath);          
   
  var approvers = aItems.map(function (item) {
     return {
         name: item.name,
         mail: item.mail,
         role: item.role || "",
     };
  });
        var totalApprovers = approvers.length;
         BusyIndicator.show();
   
         var oData = {
           wf_id: wfId,
           name: "",
           description: "",
           approvers: approvers,
           flow_config: "",
           users: "",
           tot_approvers: totalApprovers,
           priority: "",
           created_by: this.globalModel.userinfoo,
           created_at: new Date().toISOString(),
       };
         jQuery.ajax({
           type: "POST",
           headers: {
             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
           },
           data: JSON.stringify(oData),
           contentType: "application/json",
           url: this.URL + "/wf_update_stage",
           dataType: "json",
           async: true,
           success: function (data) {
             BusyIndicator.hide();
             MessageBox.success(data.message);
             // that.handleClose();
             that.getWFStage()
           },
           error: function (error) {
             MessageBox.error(error.responseText);
             BusyIndicator.hide();
           },
         });
   },
      onOpenDeleteNodeDialog: function () {
        this._getDeleteNodeDialog().open();
      },
 
      _getDeleteNodeDialog: function () {
        if (!this._oDeleteNodeDialog) {
          this._oDeleteNodeDialog = this.byId("deleteNodeDialog");
        }
        return this._oDeleteNodeDialog;
      },
 
      onDeleteNode: function () {
        var oSelect = this.byId("deleteNodeSelect");
        var sNodeId = oSelect.getSelectedKey();
 
        // Check if the selected node is "Start"
        if (!sNodeId || sNodeId === "node0") {
          // Assuming "node0" is the ID for "Start"
          MessageToast.show("Cannot delete the Start node.");
          return;
        }
 
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
        var aLines = oModel.getProperty("/lines");
 
        // Find the node to delete
        var oNodeToDelete = aNodes.find((node) => node.id === sNodeId);
        if (!oNodeToDelete) {
          MessageToast.show("Node not found.");
          return;
        }
 
        // Find and update the lines (connect parent to child of deleted node)
        var aIncomingLines = aLines.filter((line) => line.to === sNodeId);
        var aOutgoingLines = aLines.filter((line) => line.from === sNodeId);
 
        // If there is one incoming line and one outgoing line, connect them
        if (aIncomingLines.length === 1 && aOutgoingLines.length === 1) {
          aIncomingLines[0].to = aOutgoingLines[0].to;
        }
 
        // Remove lines associated with the node
        aLines = aLines.filter(
          (line) => line.from !== sNodeId && line.to !== sNodeId
        );
 
        // Remove the node and update the model
        aNodes = aNodes.filter((node) => node.id !== sNodeId);
        oModel.setProperty("/nodes", aNodes);
        oModel.setProperty("/lines", aLines);
 
        // Close the dialog
        this._getDeleteNodeDialog().close();
      },
 
      onDeleteDialogCancel: function () {
        this._getDeleteNodeDialog().close();
      },
 
      // Open the Rename Node Dialog
      onOpenRenameNodeDialog: function () {
        this._getRenameNodeDialog().open();
      },
 
      // Get the Rename Node Dialog
      _getRenameNodeDialog: function () {
        if (!this._oRenameNodeDialog) {
          this._oRenameNodeDialog = this.byId("renameNodeDialog");
        }
        return this._oRenameNodeDialog;
      },
 
      // Handle Node Renaming
      onRenameNode: function () {
        var oSelect = this.byId("renameNodeSelect");
        var oInput = this.byId("renameNodeInput");
        var sNodeId = oSelect.getSelectedKey();
        var sNewName = oInput.getValue().trim();
 
        if (!sNodeId) {
          MessageToast.show("Please select a node.");
          return;
        }
 
        if (!sNewName) {
          oInput.setValueState("Error");
          MessageToast.show("New name is required.");
          return;
        }
 
        var oModel = this.getView().getModel("oModel");
        var aNodes = oModel.getProperty("/nodes");
 
        // Find the node and update its label
        var oNodeToRename = aNodes.find((node) => node.id === sNodeId);
        if (oNodeToRename) {
          oNodeToRename.label = sNewName;
          oModel.setProperty("/nodes", aNodes);
          MessageToast.show("Node renamed successfully.");
        } else {
          MessageToast.show("Node not found.");
        }
 
        oInput.setValueState("None");
        oInput.setValue("");
        this._getRenameNodeDialog().close();
      },
 
      // Cancel the Rename Dialog
      onRenameDialogCancel: function () {
        var oInput = this.byId("renameNodeInput");
        oInput.setValueState("None");
        oInput.setValue("");
        this._getRenameNodeDialog().close();
      },
 
      _saveJson: function (sJson) {
        var blob = new Blob([sJson], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "workflow.json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      },
 
      onPressSave: function () {
        var oNameInput = this.getView().byId("name");
        var oDescInput = this.getView().byId("desc");
        var oTypeInput = this.getView().byId("selectTypeID");
 
        // Get the values of the inputs
        var WF_Name = oNameInput.getValue();
        var WF_Desc = oDescInput.getValue();
 
        var oType = oTypeInput.getSelectedKey();
 
        // Initialize a flag to check if the form is valid
        var bValid = true;
 
        // Validate Name field
        if (!WF_Name) {
          oNameInput.setValueState("Error");
          oNameInput.setValueStateText("Name is required.");
          bValid = false;
        } else {
          oNameInput.setValueState("None"); // Clear the error if valid
        }
 
        // Validate Description field
        if (!WF_Desc) {
          oDescInput.setValueState("Error");
          oDescInput.setValueStateText("Description is required.");
          bValid = false;
        } else {
          oDescInput.setValueState("None"); // Clear the error if valid
        }
 
        // Validate type field
        if (!oType) {
          oTypeInput.setValueState("Error");
          oTypeInput.setValueStateText("Type is required.");
          bValid = false;
        } else {
          oTypeInput.setValueState("None"); // Clear the error if valid
        }
 
        var oGraph = this.byId("graph");
        var aNodes = oGraph.getNodes();
        var aLines = oGraph.getLines();
 
        // Validate Nodes and Lines
        if (aNodes.length === 0) {
          sap.m.MessageToast.show("Please add at least one node.");
          bValid = false;
        }
 
        if (aLines.length === 0) {
          sap.m.MessageToast.show("Please add at least one connection.");
          bValid = false;
        }
 
        // If the form is not valid, stop the save process
        if (!bValid) {
          sap.m.MessageToast.show("Please fill out the required fields.");
          return; // Exit the function to prevent further processing
        }
 
        // Prepare JSON data
        var oData = {
          nodes: [],
          lines: [],
          name: "", // Initialize name field
          description: "", // Initialize description field
          wf_type: "",
        };
 
        aNodes.forEach(function (oNode) {
          oData.nodes.push({
            id: oNode.getKey(),
            label: oNode.getTitle(),
            shape: oNode.getShape(),
            status: oNode.getStatus(),
            icon: oNode.getIcon(),
            type: oNode.getCustomData()[0].getValue(),
          });
        });
 
        aLines.forEach(function (oLine) {
          oData.lines.push({
            from: oLine.getFrom(),
            to: oLine.getTo(),
          });
        });
 
        // Get the name and description values from the input fields
        var WF_Name = this.getView().byId("name").getValue();
        var WF_Desc = this.getView().byId("desc").getValue();
 
        var currentDateTime = new Date();
 
        // Format the date and time as per your requirement
        var formattedDate = currentDateTime.toLocaleDateString(); // e.g., "MM/DD/YYYY"
        var formattedTime = currentDateTime.toLocaleTimeString(); // e.g., "HH:MM:SS AM/PM"
 
        // Add name and description to the JSON data
        oData.name = WF_Name;
        oData.description = WF_Desc;
        oData.wf_type = oType;
        oData.created_by = this.globalModel.userinfoo;
        oData.created_at = formattedDate + " " + formattedTime;
 
        // Convert the data to JSON string
        var sJson = JSON.stringify(oData);
 
        // Call your save API
        this.saveWFAPI(sJson);
      },
 
      onPressUpdate: function () {
        var oNameInput = this.getView().byId("name");
        var oDescInput = this.getView().byId("desc");
        var oTypeInput = this.getView().byId("selectTypeID");
 
        // Get the values of the inputs
        var WF_Name = oNameInput.getValue();
        var WF_Desc = oDescInput.getValue();
 
        var oType = oTypeInput.getSelectedKey();
 
        // Initialize a flag to check if the form is valid
        var bValid = true;
 
        // Validate Name field
        if (!WF_Name) {
          oNameInput.setValueState("Error");
          oNameInput.setValueStateText("Name is required.");
          bValid = false;
        } else {
          oNameInput.setValueState("None"); // Clear the error if valid
        }
 
        // Validate Description field
        if (!WF_Desc) {
          oDescInput.setValueState("Error");
          oDescInput.setValueStateText("Description is required.");
          bValid = false;
        } else {
          oDescInput.setValueState("None"); // Clear the error if valid
        }
 
        // Validate type field
        if (!oType) {
          oTypeInput.setValueState("Error");
          oTypeInput.setValueStateText("Type is required.");
          bValid = false;
        } else {
          oTypeInput.setValueState("None"); // Clear the error if valid
        }
 
        // If the form is not valid, stop the save process
        if (!bValid) {
          sap.m.MessageToast.show("Please fill out the required fields.");
          return; // Exit the function to prevent further processing
        }
        // Get the Graph control
        var oGraph = this.byId("graph");
 
        // Get the data from the Graph
        var aNodes = oGraph.getNodes();
        var aLines = oGraph.getLines();
 
        // Prepare JSON data
        var oData = {
          wf_id: this.wfid,
          nodes: [],
          lines: [],
          name: WF_Name, // Initialize name field
          description: WF_Desc,
          updated_by: this.globalModel.userinfoo,
          wf_type: oType,
          // Initialize description field
        };
 
        aNodes.forEach(function (oNode) {
          oData.nodes.push({
            id: oNode.getKey(),
            label: oNode.getTitle(),
            shape: oNode.getShape(),
            status: oNode.getStatus(),
            icon: oNode.getIcon(),
            type: oNode.getCustomData()[0].getValue(),
          });
        });
 
        aLines.forEach(function (oLine) {
          oData.lines.push({
            from: oLine.getFrom(),
            to: oLine.getTo(),
          });
        });
        this.wfUpdateAppWorkflow(oData);
      },
 
      wfUpdateAppWorkflow: function (oData) {
        var that = this;
        BusyIndicator.show();
 
        jQuery.ajax({
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          data: JSON.stringify(oData),
          contentType: "application/json",
          url: this.URL + "/wf_update",
          dataType: "json",
          async: true,
          success: function (data) {
            BusyIndicator.hide();
            MessageBox.success(data.message);
            that.getOwnerComponent()
              .getModel("oGlobalWFModel")
              .setProperty("/selectedWorkflowId", undefined);
            that.getOwnerComponent().getRouter().navTo("Routeworkflow_builder");
          },
          error: function (error) {
            MessageBox.error(JSON.parse(error.responseText).message);
            BusyIndicator.hide();
          },
        });
      },
 
      saveWFAPI(sJson) {
        var that = this;
        BusyIndicator.show();
 
        jQuery.ajax({
          type: "POST",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          data: sJson,
          contentType: "application/json",
          url: this.URL + "/wf_insert",
          dataType: "json",
          async: true,
          success: function (data) {
            BusyIndicator.hide();
            MessageBox.success(data.message);
            that.wf_id = data.message.wf_id;
            that.getSaveWF();
            that.getOwnerComponent()
              .getModel("oGlobalWFModel")
              .setProperty("/selectedWorkflowId", undefined);
            that.getOwnerComponent().getRouter().navTo("Routeworkflow_builder");
 
 
          },
          error: function (error) {
            MessageBox.error(error.responseText);
            BusyIndicator.hide();
          },
        });
      },
 
      getSaveWF: function () {
        var that = this;
        BusyIndicator.show();
 
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: this.URL + "/wf_list",
          dataType: "json",
          async: true,
          success: function (data) {
            BusyIndicator.hide();
          },
          error: function (error) {
            MessageBox.error(error.responseText);
            BusyIndicator.hide();
          },
        });
      },
 
      onSelectType: function (oEvent) {
        this.sSelectedKeyType = oEvent.getSource().getSelectedKey();
        if (this.sSelectedKeyType == "Job Scheduler Logs") {
          var Dimensionbutton = sap.ui.getCore().byId("dimensionButton")
          Dimensionbutton.setEnabled(false)
        }
        else {
          var Dimensionbutton = sap.ui.getCore().byId("dimensionButton")
          Dimensionbutton.setEnabled(true)
        }
      },
      onCloseMailConfig: function () {
        // Destroy the alert add dialog
        this.byId("Mailconfig").destroy();
        // Set the pErrorLogPopover variable to undefined
        this.pErrorLogPopover = undefined;
      },
      onLoadUsers: function (oEvent) {
        BusyIndicator.show(0);
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          },
          contentType: "application/json",
          //  url: that.URL + "/getRoles",
          url: that.URL + "/getpayoutroles",
          dataType: "json",
          async: false,
          success: function (data) {
            BusyIndicator.hide();
            let oModelRoles = new JSONModel(data.data);
            oModelRoles.setSizeLimit(999999);
            that.getView().setModel(oModelRoles, "oModelRoles");
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
        });
      },
      onPressLineItem: function (oEvent) {
        var oTable = oEvent.getSource();
        var iSelectedIndex = oTable.getSelectedIndex();
        if (iSelectedIndex < 0) {
          return;
        }
 
        let ID = oTable.getContextByIndex(iSelectedIndex).getObject().BTP_DESCRIPTION;
        BusyIndicator.show(0);
        // this.getView().byId("fcl").setLayout(this.FCLLayout.TwoColumnsMidExpanded);
 
        var that = this;
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
          },
          contentType: "application/json",
          url: that.URL + `/getUsersByGroup?group_name=['${ID}']`,
          dataType: "json",
          async: false,
          success: function (data) {
            BusyIndicator.hide();
 
            let oModelUsers = new JSONModel(data);
            oModelUsers.setSizeLimit(999999);
            that.getView().setModel(oModelUsers, "oModelUsers");
          },
          error: function (e) {
            BusyIndicator.hide();
            console.log("error: " + e);
          },
 
        });
 
      },
      handleAddApproversPressMail: function () {
        var oSplitapp = this.getView().byId("splitApp")
        oSplitapp.setVisible(true)
         var oSaveapproversbutton=this.getView().byId("Savebuttonapprovers")
         oSaveapproversbutton.setEnabled(true)
        var UpdateapproversButton = this.getView().byId("updateapprovers")
        UpdateapproversButton.setVisible(true)
        var oTable = this.byId("idProcessTablePayoutApproves");
        oTable.clearSelection();
        this.onLoadUsers()
      },
      getWFStage() {
        var that = this;
        BusyIndicator.show();
        jQuery.ajax({
          type: "GET",
          headers: {
            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
          },
          contentType: "application/json",
          url: this.URL + "/get_wf_staged?wf_id=" + this.wfid,
          success: function (data) {
            BusyIndicator.hide();
            // that.byId("stageName").setValue(data.name);
            // that.byId("stageDesc").setValue(data.description)
            // that
            //   .getOwnerComponent()
            //   .getModel("oGlobalWFModel")
            //   .setProperty("/wf_stage", data);
            that
              .getOwnerComponent()
              .getModel("oGlobalWFModel")
              .setProperty("/approversemail", data.approvers);
   
   
            var oModel = that.getView().getModel();
            oModel.setProperty("/isParallel", data.flow_config === "par");
            oModel.setProperty("/isLimitUsers", data.users === "limit");
            oModel.setProperty("/tot_approvers", parseInt(data.tot_approvers));
            oModel.setProperty("/priority", data.priority);
           
          },
          error: function (error) {
            BusyIndicator.hide();
            MessageBox.error(
              "Failed to fetch workflow data. " + error.responseText
            );
          },
        });
      },
    });
  }
);