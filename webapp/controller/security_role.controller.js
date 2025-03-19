sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
	"sap/ui/core/BusyIndicator",
    "sap/m/MessageBox"
    
], function (Controller, JSONModel, BusyIndicator,MessageBox) {
    "use strict";
   
    return Controller.extend("payoutdev.controller.security_role", {
        /**
 * Initializes the controller.
 *
 * @function
 * @public
 */
    onInit: function () {
                 var that = this;
                 that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
                 that.globalModel = that.getOwnerComponent().getModel("globalModel");
                 var oModel = new JSONModel(that.globalModel);
                 oModel.setSizeLimit(500);
                 that.getView().setModel(oModel, "oModel");
                  that.URL = that.globalModel.URL;
                  this.getPayoutSecurityRoles();
                  that.getView().getModel("oModel").setProperty("/oSecurityRoleEnableEdit", false);
                  var router = this.getOwnerComponent().getRouter().getRoute("RouteSecurityRoleSelection");
                router.attachMatched(this.onRouteMatched, this);
        },
        onRouteMatched:function(){
            this.getView().byId("idComboRoleSelect").setSelectedKey("zsra_role_BP_Analyst");
            this.onCancelTable();
        },
        getPayoutSecurityRoles:function(){
            let that= this;
            BusyIndicator.show();
            jQuery.ajax({
                type: "GET",
                
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/getPayoutRoles",
                dataType: "json",
                success: function (data) {
                    BusyIndicator.hide();
                   that.getView().getModel("oModel").setProperty("/oSecurityRolesListData", data.data);
                },
                error: function (e) {
                    BusyIndicator.hide();
                    console.error("error: " + e); // Log error message if request fails
                }
            });
        },
        onChangeRole: function(oEvent) {
            // var selectedItemName = oEvent.getParameters().selectedItem.getKey();
            // let oSelectedItem = oEvent.getSource().getSelectedKey();
            let oSelectedItem =  this.getView().byId("idComboRoleSelect").getSelectedKey();
            let that= this;
            BusyIndicator.show();
            jQuery.ajax({
                type: "GET",
                
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/getPayoutRoleInput?ROLE_DESCRIPTION='" + oSelectedItem +"'",
                dataType: "json",
                success: function (data) {
                    BusyIndicator.hide();
                   that.getView().getModel("oModel").setProperty("/selectedParentDetails", data.data);
                   let copiedData = JSON.parse(JSON.stringify(data.data));
                  that.oSecurityModel = new JSONModel();
                  that.oSecurityModel.setData(copiedData);
                   that.getView().getModel("oModel").refresh(true);
                //    console.log(data);
                },
                error: function (e) {
                    BusyIndicator.hide();
                    console.error("error: " + e); // Log error message if request fails
                }
            });
            var oModel = this.getView().getModel("oModel");
            
            this.getView().byId("treeTable").setVisible(true);
            // this.getView().byId("idPanelView3").setVisible(true);
            // this.getView().byId("idIllustratedMessage").setVisible(false);
        },
        onEdit:function(oEvent){
            // this.getView().getModel("oModel").oSecurityRoleEnableEdit= true;
            this.getView().getModel("oModel").setProperty("/oSecurityRoleEnableEdit", true);
            // let oVisible =  this.globalModel.oUserPermissions.ADMIN_SECURITY_ROLES_EDIT_STATUS;
            this.getView().getModel("oModel").refresh(true);
            this.getView().byId("idEditButton").setVisible(false);
            // this.getView().byId("idEditButton").setVisible(!oVisible);

            this.getView().byId("idSaveButton").setVisible(true);
            this.getView().byId("idCancelButton").setVisible(true);
        },
        onCancelTable:function(){
            var oVisible =  this.globalModel.oUserPermissions.ADMIN_SECURITY_ROLES_EDIT_STATUS;
    // this.getView().byId("idEditButton").setVisible(oVisible);
            this.getView().byId("idEditButton").setVisible(true);
            this.getView().byId("idSaveButton").setVisible(false);
            this.getView().byId("idCancelButton").setVisible(false);
            this.getView().getModel("oModel").setProperty("/oSecurityRoleEnableEdit", false);
            this.onChangeRole();
        },
        onSaveTable:function(){
            let that = this;
            let oPayload = this.collectTableData();
            let oAuditLogsPayload = this.onGetAuditLogsPayload();
            BusyIndicator.show();
            jQuery.ajax({
                type: "PUT",
                
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/updatePayoutRoleInput",
                data: JSON.stringify(oPayload),
                dataType: "json",
                success: function (data) {
                    BusyIndicator.hide();
                    MessageBox.success(data.response);
                    var oVisible =  that.globalModel.oUserPermissions.ADMIN_SECURITY_ROLES_EDIT_STATUS;
                    // that.getView().byId("idEditButton").setVisible(oVisible);
                    that.getView().byId("idEditButton").setVisible(true);
                    that.getView().byId("idSaveButton").setVisible(false);
                    that.getView().byId("idCancelButton").setVisible(false);
                    that.getView().getModel("oModel").setProperty("/oSecurityRoleEnableEdit", false);
                    that.onPostAuditLogs(oAuditLogsPayload);
                //    that.getView().getModel("oModel").setProperty("/oSecurityRolesListData", data.data);
                that.onChangeRole();
                },
                error: function (e) {
                    BusyIndicator.hide();
                    MessageBox.error(e.responseText);
                    console.error("error: " + e); // Log error message if request fails
                }
            });

        },
        // Function to collect data and create the payload
 collectTableData:function() {
    var that = this;
    // console.log(that.oSecurityModel);
    var oTreeTable = this.getView().byId("treeTable");
    var oModel = oTreeTable.getModel("oModel");
    var aTableData = oModel.getProperty("/selectedParentDetails");

    var aPayload = [];

    function collectData(items, roleDescription, menuDescription) {
        items.forEach(function (item) {
            var oData = {
                ROLE_DESCRIPTION: roleDescription,
                MENU_DESCRIPTION: menuDescription,
                ACTION_DESCRIPTION: item.ACTION_DESCRIPTION,
                READ_STATUS: item.READ_STATUS,
                CREATE_STATUS: item.CREATE_STATUS,
                EDIT_STATUS: item.EDIT_STATUS,
                DELETE_STATUS: item.DELETE_STATUS,
                DOWNLOAD_STATUS: item.DOWNLOAD_STATUS,
                UPLOAD_STATUS: item.UPLOAD_STATUS
                
            };

            aPayload.push(oData);

            // Recursively collect data for children if any
            if (item.Child && item.Child.length > 0) {
                collectData(item.Child, roleDescription, menuDescription);
            }
        });
    }

    aTableData.forEach(function (role) {
        collectData(role.Child, role.ROLE_DESCRIPTION, role.MENU_DESCRIPTION);
    });

    return aPayload;
},

onChangeStatusSwitch:function(oEvent){
    console.log(oEvent);
    var oSelectedObject =  oEvent.getSource().getParent().getParent().getBindingContext("oModel").getObject();
    let sFullPath = oEvent.getSource().getParent().getParent().getBindingContext("oModel").getPath();
    var indexOfChild = sFullPath.indexOf('/Child');

// Extract the path before '/Child'
    var oParentPath = sFullPath.substring(0, indexOfChild);
    var oModel = this.getView().getModel("oModel");
    var selectedParentDetails = oModel.getProperty(oParentPath);
    // console.log(oSelectedObject);
},
onGetAuditLogsPayload:function(){
    let that = this;
    let postauditlogs = [];
    var oModel = this.getView().byId("treeTable").getModel("oModel");
    var aTableData = oModel.getProperty("/selectedParentDetails");
    let newData = aTableData;
    let oldData = this.oSecurityModel.getData();
    let oRoleName = this.getView().byId("idComboRoleSelect").getSelectedItem().getText();
newData.forEach(newItem => {
    let oldItem = oldData.find(item => item.ROLE_INPUT_ID === newItem.ROLE_INPUT_ID);

    if (oldItem) {
        newItem.Child.forEach(newAction => {
            let oldAction = oldItem.Child.find(action => action.ACTION_DESCRIPTION === newAction.ACTION_DESCRIPTION);

            if (oldAction) {
                
                Object.keys(newAction).forEach(key => {
                    if (newAction[key] !== oldAction[key]) {
                       
                        let oldValueString = `${key}: ${oldAction[key] ? 'YES' : 'NO'}`;
let newValueString = `${key}: ${newAction[key] ? 'YES' : 'NO'}`;


                        let payload = {
                            CREATED_BY: that.globalModel.userinfoo,
                            REQUEST_MODE: "UPDATE",
                            DESCRIPTION: `Security matrix value for Role ${oRoleName} has been changed for ${newItem.MENU_DESCRIPTION} - ${newAction.ACTION_DESCRIPTION}`,
                            OLD_VALUE: oldValueString.toUpperCase(),
                            NEW_VALUE: newValueString.toUpperCase()
                        };
                        postauditlogs.push(payload);
                    }
                });
            }
        });
    }
});

return postauditlogs;
},
onPostAuditLogs: function(oPayLoad){
    var that =this;
   
 
     $.ajax({
            url: that.URL + "/postAuditLogs",
            type: 'POST',
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            contentType: 'application/json; charset=utf-8',
            dataType: 'json',
            data: JSON.stringify(oPayLoad),
            success: function (response) {
              //  console.log("response", response);
 
            },
            error: function (e) {
                // console.log("e", e);
                console.log("e.res", e.responseText);
                MessageBox.error(e.responseText);
 
            }
        });
}
 

    });
});